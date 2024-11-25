// AnimatedFlowRender.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ComponentData,
  EffectType,
  FlowType,
  FlowAction,
} from "@/types/layout";
import { PageOption } from "@/types/page";
import { useCompStateStore } from "@/stores/useCompStateStore";
import { AnimatedDiv } from "@/ui/Editor/Styles/styled"; // Import styled component

interface AnimatedComponentProps {
  data: ComponentData;
  pageOptions: PageOption[];
  children?: React.ReactNode;
  modeEdit?: boolean;
  id: string;
  isPreview?: boolean;
}

const AnimatedFlowRender: React.FC<AnimatedComponentProps> = ({
  id,
  data,
  pageOptions,
  children,
  modeEdit = false,
  isPreview = false,
}) => {
  const router = useRouter();

  const setCompState = useCompStateStore((state) => state.setCompState);
  const compState = useCompStateStore((state) => state.compState);
  const isShowInitial = compState[id] !== undefined ? compState[id] : true;

  const [shouldRender, setShouldRender] = useState(isShowInitial);
  const [currentEffect, setCurrentEffect] = useState<string>("");

  const { appearEffect, hoverEffect, clickEffect, hideEffect } =
    data as EffectType;

  useEffect(() => {
    if (modeEdit) {
      if (appearEffect && appearEffect !== "none") {
        setCurrentEffect(appearEffect);
      }
      setShouldRender(true);

      const showDuration = 1000;
      const hideDuration = 1000;

      const showTimeout = setTimeout(() => {
        if (hideEffect && hideEffect !== "none") {
          setCurrentEffect(`hide-${hideEffect}`);
          const hideTimeout = setTimeout(() => {
            // Sau khi hideEffect kết thúc, hiển thị bình thường mà không có hiệu ứng
            setCurrentEffect("");
            setShouldRender(true);
          }, hideDuration);

          return () => clearTimeout(hideTimeout);
        } else {
          // Khi hideEffect = "none", đặt lại currentEffect để các hiệu ứng hover hoạt động
          setCurrentEffect("");
        }
      }, showDuration);

      return () => clearTimeout(showTimeout);
    }
  }, [appearEffect, hideEffect, modeEdit]);

  useEffect(() => {
    if (modeEdit) return;

    if (isShowInitial) {
      setShouldRender(true);
      if (appearEffect && appearEffect !== "none") {
        setCurrentEffect(appearEffect);
        // Đặt lại currentEffect sau khi hoàn thành hiệu ứng appear
        const appearTimeout = setTimeout(() => {
          setCurrentEffect("");
        }, 1000); // Đảm bảo thời gian trùng với duration của appearEffect
        return () => clearTimeout(appearTimeout);
      } else {
        setCurrentEffect("");
      }
    } else {
      if (hideEffect && hideEffect !== "none") {
        setCurrentEffect(`hide-${hideEffect}`);

        const animationDuration = 1000;
        const timeout = setTimeout(() => {
          setShouldRender(false);
          setCurrentEffect("");
        }, animationDuration);
        return () => clearTimeout(timeout);
      } else {
        setShouldRender(false);
        setCurrentEffect("");
      }
    }
  }, [isShowInitial, appearEffect, hideEffect, modeEdit]);

  if (!shouldRender && !modeEdit) {
    return <div style={{ visibility: "hidden" }}>{children}</div>;
  }

  if (!data) {
    return <>{children}</>;
  }

  const { triggerType, actions } = data as FlowType;

  const hasAppearEffect = modeEdit
    ? appearEffect
    : appearEffect && appearEffect !== "none";
  const hasHoverEffect = hoverEffect && hoverEffect !== "none";
  const hasClickEffect = clickEffect && clickEffect !== "none";

  if (!hasAppearEffect && !hasHoverEffect && !hasClickEffect && !actions) {
    return <>{children}</>;
  }

  // Xử lý các hiệu ứng hover và click
  const handleHoverEffect = hasHoverEffect ? hoverEffect : undefined;
  const handleClickEffect = hasClickEffect ? clickEffect : undefined;

  // Xác định kích thước dựa trên modeEdit
  const sizeProps = {
    $widthFull: !modeEdit,
    $heightFull: !modeEdit,
  };

  const getPath = (action: FlowAction): string => {
    if (action.actionType === "openPage") {
      if (action.pageId) {
        const page = pageOptions.find((p) => p.id === action.pageId);
        if (page) {
          return `/${page.path}`;
        } else {
          console.warn(`Page with id "${action.pageId}" not found`);
          return "/";
        }
      } else if (action.url) {
        return action.url;
      } else {
        return "/";
      }
    }
    return "";
  };

  const executeAction = (action: FlowAction) => {
    switch (action.actionType) {
      case "openPage": {
        const path = getPath(action);
        if (!path) break;

        const isInternalPath = path.startsWith("/");
        const alertMessage = action.openInNewTab
          ? `Hành động này sẽ mở link [${path}] trong tab mới sau khi bạn xuất bản.`
          : isInternalPath
            ? `Hành động này sẽ đi đến trang [${path}] sau khi bạn xuất bản.`
            : `Hành động này sẽ chuyển hướng trang hiện tại đến [${path}] sau khi bạn xuất bản.`;

        if (isPreview) {
          alert(alertMessage);
        } else {
          if (action.openInNewTab) {
            window.open(path, "_blank", "noopener,noreferrer");
          } else if (isInternalPath) {
            router.push(path);
          } else {
            window.open(path, "_self", "noopener,noreferrer");
          }
        }
        break;
      }
      case "sendEmail":
        if (action.emailAddress) {
          window.location.href = `mailto:${action.emailAddress}`;
        }
        break;
      case "makeCall":
        if (action.phoneNumber) {
          window.location.href = `tel:${action.phoneNumber}`;
        }
        break;
      case "hide":
        if (action.targetComponentIds && action.targetComponentIds.length > 0) {
          const newState: { [key: string]: boolean } = {};
          action.targetComponentIds.forEach((targetId) => {
            newState[targetId] = false;
          });
          setCompState(newState);
        }
        break;
      case "show":
        if (action.targetComponentIds && action.targetComponentIds.length > 0) {
          const newState: { [key: string]: boolean } = {};
          action.targetComponentIds.forEach((targetId) => {
            newState[targetId] = true;
          });

          setCompState(newState);
        }
        break;
      default:
        break;
    }
  };

  const handleTrigger = () => {
    if (actions && actions.length > 0) {
      actions.forEach((action) => executeAction(action));
    }
  };

  const eventHandlers =
    triggerType === "onDoubleClick"
      ? { onDoubleClick: handleTrigger }
      : triggerType === "onClick"
        ? { onClick: handleTrigger }
        : {};

  const renderFlowAction = () => {
    return (
      <AnimatedDiv
        $currentEffect={currentEffect}
        $hoverEffect={handleHoverEffect}
        $clickEffect={handleClickEffect}
        {...sizeProps}
        {...eventHandlers}
      >
        {children}
      </AnimatedDiv>
    );
  };

  return <>{renderFlowAction()}</>;
};

export default AnimatedFlowRender;
