// src/components/AnimatedComponent.jsx
import React from "react";
import { ComponentType } from "@/types/layout";

interface AnimatedComponentProps {
  component?: ComponentType;
  children?: React.ReactNode;
}

const AnimatedComponent: React.FC<AnimatedComponentProps> = ({
  component,
  children,
}) => {
  if (!component) {
    // Không có prop component, trả về children trực tiếp
    return <>{children}</>;
  }

  const { appearEffect, hoverEffect, clickEffect } = component;

  // Kiểm tra sự tồn tại của từng hiệu ứng
  const hasAppearEffect = appearEffect && appearEffect !== "none";
  const hasHoverEffect = hoverEffect && hoverEffect !== "none";
  const hasClickEffect = clickEffect && clickEffect !== "none";

  // Nếu không có hiệu ứng nào, trả về children trực tiếp
  if (!hasAppearEffect && !hasHoverEffect && !hasClickEffect) {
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

  // Conditionally wrap children with hover/click effects
  const wrappedWithHoverClick =
    hasHoverEffect || hasClickEffect ? (
      <div className={`w-full h-full ${hoverClickClass}`}>{children}</div>
    ) : (
      children
    );

  // Conditionally wrap with appear effect
  return hasAppearEffect ? (
    <div className={`w-full h-full ${appearClass}`}>
      {wrappedWithHoverClick}
    </div>
  ) : (
    wrappedWithHoverClick
  );
};

export default AnimatedComponent;
