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
      setCurrentEffect(`effect-${appearEffect}`);
      setShouldRender(true);

      const showDuration = 1000;
      const hideDuration = 1000;

      const showTimeout = setTimeout(() => {
        setCurrentEffect(`effect-hide-${hideEffect}`);
        const hideTimeout = setTimeout(() => {
          setCurrentEffect(`effect-${appearEffect}`);
          setShouldRender(true);
        }, hideDuration);

        return () => clearTimeout(hideTimeout);
      }, showDuration);

      return () => clearTimeout(showTimeout);
    }
  }, [appearEffect, hideEffect, modeEdit]);

  useEffect(() => {
    if (modeEdit) return;

    if (isShowInitial) {
      setShouldRender(true);
      if (appearEffect && appearEffect !== "none") {
        setCurrentEffect(`effect-${appearEffect}`);
      } else {
        setCurrentEffect("");
      }
    } else {
      if (hideEffect && hideEffect !== "none") {
        setCurrentEffect(`effect-hide-${hideEffect}`);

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
    return <div className="invisible">{children}</div>;
  }

  if (!data) {
    return <>{children}</>;
  }

  // Update: Destructure triggerType and actions from data
  const { triggerType, actions } = data as FlowType;

  // Check for effects
  const hasAppearEffect = modeEdit
    ? appearEffect
    : appearEffect && appearEffect !== "none";
  const hasHoverEffect = hoverEffect && hoverEffect !== "none";
  const hasClickEffect = clickEffect && clickEffect !== "none";

  if (!hasAppearEffect && !hasHoverEffect && !hasClickEffect && !actions) {
    return <>{children}</>;
  }

  const hoverClickClass = [
    hasHoverEffect ? `effect-hover-${hoverEffect}` : "",
    hasClickEffect ? `effect-click-${clickEffect} cursor-pointer` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const getSizeClass = modeEdit ? "" : "w-full h-full";

  // Update: Function to get path from pageOptions based on action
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

  // Update: Function to execute individual actions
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

  // Update: Function to handle the trigger event
  const handleTrigger = () => {
    if (actions && actions.length > 0) {
      console.log("dang hand;le");
      actions.forEach((action) => executeAction(action));
    }
  };
  // Update: Determine event handlers based on triggerType
  const eventHandlers =
    triggerType === "onDoubleClick"
      ? { onDoubleClick: handleTrigger }
      : triggerType === "onClick"
        ? { onClick: handleTrigger }
        : {};

  const wrappedWithHoverClick =
    hasHoverEffect || hasClickEffect ? (
      <div className={`${getSizeClass} ${hoverClickClass}`}>{children}</div>
    ) : (
      children
    );

  // Update: Function to render content based on actions and triggerType
  const renderFlowAction = () => {
    if (triggerType === "onClick" || triggerType === "onDoubleClick") {
      return (
        <div
          className={`block ${getSizeClass} ${currentEffect}`}
          {...eventHandlers}
        >
          {wrappedWithHoverClick}
        </div>
      );
    }

    return (
      <div
        className={`block ${getSizeClass} ${currentEffect}`}
        {...eventHandlers}
      >
        {wrappedWithHoverClick}
      </div>
    );
  };

  const finalClassName = modeEdit
    ? actions &&
      actions.some(
        (action) =>
          action.actionType === "show" || action.actionType === "hide",
      )
      ? hasAppearEffect
        ? `effect-${appearEffect} ${getSizeClass}`
        : `${getSizeClass}`
      : `${getSizeClass} ${currentEffect}`.trim()
    : `${getSizeClass} ${currentEffect}`.trim();

  return <div className={`${finalClassName}`}>{renderFlowAction()}</div>;
};

export default AnimatedFlowRender;
