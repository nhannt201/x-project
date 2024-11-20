"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ComponentData, EffectType, FlowType } from "@/types/layout";
import { PageOption } from "@/types/page";
import Link from "next/link";
import { useCompStateStore } from "@/stores/useCompStateStore";
import { state } from "@aws-sdk/core";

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

  const compState = useCompStateStore((state) => state.compState);
  const isShow = compState[id];

  if (!isShow && !modeEdit) {
    return <div className="invisible">{children}</div>;
  }

  if (!data) {
    // Không có prop component, trả về children trực tiếp
    return <>{children}</>;
  }

  // Destructure EffectType properties
  const { appearEffect, hoverEffect, clickEffect } = data as EffectType;

  // Destructure FlowType properties
  const {
    actionType,
    triggerType,
    emailAddress,
    phoneNumber,
    openInNewTab,
    url,
    pageId,
  } = data as FlowType;

  // Kiểm tra sự tồn tại của từng hiệu ứng
  const hasAppearEffect = appearEffect && appearEffect !== "none";
  const hasHoverEffect = hoverEffect && hoverEffect !== "none";
  const hasClickEffect = clickEffect && clickEffect !== "none";

  // Nếu không có hiệu ứng nào và không có actionType, trả về children trực tiếp
  if (!hasAppearEffect && !hasHoverEffect && !hasClickEffect && !actionType) {
    return <>{children}</>;
  }

  // Xây dựng className cho appearEffect
  const appearClass = hasAppearEffect ? `effect-${appearEffect}` : "";

  // Xây dựng className cho hoverEffect và clickEffect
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

      default:
        break;
    }
  };

  // Xác định sự kiện dựa trên triggerType
  const eventHandlers =
    triggerType === "onDoubleClick" ? { onDoubleClick: handleAction } : {}; // Đối với onClick, sẽ xử lý riêng trong render

  // Conditionally wrap children với hover/click effects
  const wrappedWithHoverClick =
    hasHoverEffect || hasClickEffect ? (
      <div className={`${getSizeClass} ${hoverClickClass}`}>{children}</div>
    ) : (
      children
    );

  // Render nội dung dựa trên actionType và triggerType
  const renderFlowAction = () => {
    if (triggerType === "onDoubleClick") {
      // Khi triggerType là onDoubleClick, sử dụng div với eventHandlers
      return (
        <div
          className={`block ${getSizeClass} ${appearClass}`}
          {...eventHandlers}
        >
          {wrappedWithHoverClick}
        </div>
      );
    }

    // Khi triggerType là onClick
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

        return hasAppearEffect ? (
          <div className={`${getSizeClass} ${appearClass}`}>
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
        ) : (
          <Link
            href={path}
            target={openInNewTab ? "_blank" : "_self"}
            rel={rel}
            className={`block ${getSizeClass}`}
            prefetch
          >
            {wrappedWithHoverClick}
          </Link>
        );
      }

      case "sendEmail":
        return (
          <a
            href={`mailto:${emailAddress}`}
            className={
              hasAppearEffect
                ? `block ${getSizeClass} ${appearClass}`
                : `block ${getSizeClass}`
            }
          >
            {wrappedWithHoverClick}
          </a>
        );

      case "makeCall":
        return (
          <a
            href={`tel:${phoneNumber}`}
            className={
              hasAppearEffect
                ? `block ${getSizeClass} ${appearClass}`
                : `block ${getSizeClass}`
            }
          >
            {wrappedWithHoverClick}
          </a>
        );

      default:
        return wrappedWithHoverClick;
    }
  };

  // Conditionally wrap với appear effect
  return hasAppearEffect && triggerType !== "onDoubleClick" ? (
    <div className={`${getSizeClass} ${appearClass}`}>{renderFlowAction()}</div>
  ) : (
    renderFlowAction()
  );
};

export default AnimatedFlowRender;
