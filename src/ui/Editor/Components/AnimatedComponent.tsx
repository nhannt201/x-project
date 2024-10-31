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
  const { appearEffect, hoverEffect, clickEffect } = component ?? {};

  // Build className for appearEffect
  const appearClass =
    appearEffect && appearEffect !== "none" ? `effect-${appearEffect}` : "";

  // Build className for hoverEffect and clickEffect
  const hoverClickClass = [
    hoverEffect && hoverEffect !== "none" ? `effect-hover-${hoverEffect}` : "",
    clickEffect && clickEffect !== "none"
      ? `effect-click-${clickEffect} cursor-pointer`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`w-full h-full ${appearClass}`}>
      <div className={`w-full h-full ${hoverClickClass}`}>{children}</div>
    </div>
  );
};

export default AnimatedComponent;
