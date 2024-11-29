// src/components/ShapeHoverEffectRender.tsx

import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { ShapeHoverEffectType } from "@/types/layout";

interface ShapeHoverEffectRenderProps extends RenderComponentProps {
  isEditMode?: boolean;
}

const ShapeHoverEffectRender: React.FC<ShapeHoverEffectRenderProps> = ({
  data,
  isEditMode,
}) => {
  const {
    shape = "square",
    backgroundColor = "#000000",
    hoverBackgroundColor = "#FFFFFF",
    effectDirection = "horizontal",
    width = "auto",
    height = "auto",
  } = data as ShapeHoverEffectType;

  const [isHovered, setIsHovered] = useState(false);

  const computedWidth = width === "auto" ? "100%" : `${width}px`;
  const computedHeight = height === "auto" ? "100%" : `${height}px`;

  const shapeStyles: React.CSSProperties = {
    backgroundColor: backgroundColor,
    width: computedWidth,
    height: computedHeight,
    position: "relative",
    overflow: "hidden",
    cursor: "default",
    transition: "background-color 0.5s ease-in-out",
  };

  // Áp dụng kiểu dáng cho hình tròn
  if (shape === "circle") {
    shapeStyles.borderRadius = "50%";
  }

  // Kiểu dáng cho lớp phủ
  const overlayStyles: React.CSSProperties = {
    backgroundColor: hoverBackgroundColor,
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    transform: effectDirection === "horizontal" ? "scaleX(0)" : "scaleY(0)",
    transformOrigin: "center",
    transition: "transform 0.5s ease-in-out",
  };

  if (isHovered) {
    overlayStyles.transform = "scale(1)";
  }

  return (
    <div
      style={shapeStyles}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {!isEditMode && <div style={overlayStyles}></div>}
    </div>
  );
};

export default ShapeHoverEffectRender;
