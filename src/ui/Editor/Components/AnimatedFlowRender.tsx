"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ComponentData, EffectType, FlowType } from "@/types/layout";
import { PageOption } from "@/types/page";
import Link from "next/link";
import { useCompStateStore } from "@/stores/useCompStateStore";

interface AnimatedComponentProps {
  data?: ComponentData & FlowType;
  pageOptions: PageOption[]; // Thêm pageOptions vào props
  children?: React.ReactNode;
  modeEdit?: boolean;
  id: string;
}

const AnimatedFlowRender: React.FC<AnimatedComponentProps> = ({
  id,
  data,
  pageOptions,
  children,
  modeEdit = false,
}) => {
  const router = useRouter(); // Khởi tạo router

  const setCompState = useCompStateStore((state) => state.setCompState);
  const compState = useCompStateStore((state) => state.compState);
  const isShowInitial = compState[id] !== undefined ? compState[id] : true; // Mặc định là hiển thị nếu không định nghĩa

  // Trạng thái cục bộ để xử lý render component
  const [shouldRender, setShouldRender] = useState(isShowInitial);
  const [currentEffect, setCurrentEffect] = useState<string>("");

  // Destructure các thuộc tính từ EffectType ngay từ đầu
  const { appearEffect, hoverEffect, clickEffect, hideEffect } =
    data as EffectType;

  useEffect(() => {
    if (modeEdit) {
      setCurrentEffect(`effect-${appearEffect}`);
      setShouldRender(true);

      const showDuration = 1000;
      const hideDuration = 1000;

      const showTimeout = setTimeout(() => {
        // Ẩn phần tử
        setCurrentEffect(`effect-hide-${hideEffect}`);
        const hideTimeout = setTimeout(() => {
          // chạy qua ẩn hiện rồi trả về hiện như cũ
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

        // Sau khi hiệu ứng ẩn hoàn thành, ẩn component
        const animationDuration = 1000; // Thời gian trùng với thời gian animation của hideEffect (1s)
        const timeout = setTimeout(() => {
          setShouldRender(false);
          setCurrentEffect("");
        }, animationDuration);
        return () => clearTimeout(timeout);
      } else {
        // Nếu không có hideEffect, ẩn component ngay lập tức
        setShouldRender(false);
        setCurrentEffect("");
      }
    }
  }, [isShowInitial, appearEffect, hideEffect, modeEdit]);

  // Nếu không nên render component, trả về null
  if (!shouldRender && !modeEdit) {
    return <>{children}</>;
  }

  if (!data) {
    // Không có prop component, trả về children trực tiếp
    return <>{children}</>;
  }

  // Destructure các thuộc tính từ FlowType
  const {
    actionType,
    triggerType,
    emailAddress,
    phoneNumber,
    openInNewTab,
    url,
    pageId,
    targetComponentIds,
  } = data as FlowType;

  // Kiểm tra sự tồn tại của từng hiệu ứng
  const hasAppearEffect = modeEdit
    ? appearEffect
    : appearEffect && appearEffect !== "none";
  const hasHoverEffect = hoverEffect && hoverEffect !== "none";
  const hasClickEffect = clickEffect && clickEffect !== "none";

  // Nếu không có hiệu ứng nào và không có actionType, trả về children trực tiếp
  if (!hasAppearEffect && !hasHoverEffect && !hasClickEffect && !actionType) {
    return <>{children}</>;
  }

  // Lấy lớp CSS tương ứng với hoverEffect và clickEffect
  const hoverClickClass = [
    hasHoverEffect ? `effect-hover-${hoverEffect}` : "",
    hasClickEffect ? `effect-click-${clickEffect} cursor-pointer` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const getSizeClass = modeEdit ? "" : "w-full h-full";

  // Function để tìm path từ pageOptions
  const getPath = (): string => {
    if (actionType === "openPage") {
      if (pageId) {
        const page = pageOptions.find((p) => p.id === pageId);
        if (page) {
          return `/${page.path}`;
        } else {
          console.warn(`Page with id "${pageId}" not found`);
          return "/";
        }
      } else if (url) {
        return url;
      } else {
        return "/";
      }
    }

    // Đối với các actionType khác, không cần path
    return "";
  };

  // Hàm xử lý hành động dựa trên actionType
  const handleAction = () => {
    switch (actionType) {
      case "openPage":
        {
          const path = getPath();
          if (path) {
            if (openInNewTab) {
              window.open(path, "_blank", "noopener,noreferrer");
            } else {
              router.push(path);
            }
          }
        }
        break;

      case "sendEmail":
        if (emailAddress) {
          window.location.href = `mailto:${emailAddress}`;
        }
        break;

      case "makeCall":
        if (phoneNumber) {
          window.location.href = `tel:${phoneNumber}`;
        }
        break;

      case "hide":
        if (targetComponentIds && targetComponentIds.length > 0) {
          const newState: { [key: string]: boolean } = {};
          targetComponentIds.forEach((targetId) => {
            newState[targetId] = false;
          });
          setCompState(newState);
        }
        break;

      case "show":
        if (targetComponentIds && targetComponentIds.length > 0) {
          const newState: { [key: string]: boolean } = {};
          targetComponentIds.forEach((targetId) => {
            newState[targetId] = true;
          });
          setCompState(newState);
        }
        break;

      default:
        break;
    }
  };

  // Xác định sự kiện dựa trên triggerType
  const eventHandlers =
    triggerType === "onDoubleClick"
      ? { onDoubleClick: handleAction }
      : triggerType === "onClick"
        ? { onClick: handleAction }
        : {};

  // Conditionally wrap children với hover/click effects
  const wrappedWithHoverClick =
    hasHoverEffect || hasClickEffect ? (
      <div className={`${getSizeClass} ${hoverClickClass}`}>{children}</div>
    ) : (
      children
    );

  // Hàm render nội dung dựa trên actionType và triggerType
  const renderFlowAction = () => {
    if (triggerType === "onDoubleClick" || triggerType === "onClick") {
      // Sử dụng div với eventHandlers
      return (
        <div
          className={`block ${getSizeClass} ${currentEffect}`}
          {...eventHandlers}
        >
          {wrappedWithHoverClick}
        </div>
      );
    }

    // Khi triggerType là "none"
    switch (actionType) {
      case "openPage": {
        const path = getPath();

        if (!path) {
          // Nếu không có path, chỉ render children mà không có Link
          return wrappedWithHoverClick;
        }
        const rel = openInNewTab
          ? path.startsWith("http")
            ? "noopener noreferrer nofollow"
            : undefined
          : path.startsWith("http")
            ? "noopener noreferrer nofollow"
            : undefined;

        return (
          <div className={`${getSizeClass} ${currentEffect}`}>
            <Link
              href={path}
              target={openInNewTab ? "_blank" : "_self"}
              rel={rel}
              className={`block ${getSizeClass}`}
              prefetch
            >
              {wrappedWithHoverClick}
            </Link>
          </div>
        );
      }

      case "sendEmail":
        return (
          <a
            href={`mailto:${emailAddress}`}
            className={`block ${getSizeClass} ${currentEffect}`}
          >
            {wrappedWithHoverClick}
          </a>
        );

      case "makeCall":
        return (
          <a
            href={`tel:${phoneNumber}`}
            className={`block ${getSizeClass} ${currentEffect}`}
          >
            {wrappedWithHoverClick}
          </a>
        );

      case "hide":
      case "show":
        // Xử lý hide và show bằng cách cập nhật trạng thái
        return (
          <div
            className={`block ${getSizeClass} ${currentEffect}`}
            onClick={handleAction}
          >
            {wrappedWithHoverClick}
          </div>
        );

      default:
        return wrappedWithHoverClick;
    }
  };

  // Cập nhật finalClassName để luôn bao gồm currentEffect
  const finalClassName = modeEdit
    ? actionType === "show"
      ? hasAppearEffect
        ? `effect-${appearEffect} ${getSizeClass}`
        : `${getSizeClass}`
      : actionType === "hide"
        ? hideEffect && hideEffect !== "none"
          ? `effect-hide-${hideEffect} ${getSizeClass}`
          : `invisible ${getSizeClass}`
        : `${getSizeClass} ${currentEffect}`.trim()
    : `${getSizeClass} ${currentEffect}`.trim();

  return <div className={`${finalClassName}`}>{renderFlowAction()}</div>;
};

export default AnimatedFlowRender;
