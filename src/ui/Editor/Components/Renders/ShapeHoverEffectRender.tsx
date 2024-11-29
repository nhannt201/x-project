// src/components/ShapeHoverEffectRender.tsx

import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { FontWeightType, ShapeHoverEffectType } from "@/types/layout";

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
    content = "",
    fontSize = 16,
    fontWeight = "normal",
    letterSpacing = 0,
    textColor = "#000000",
    textAlignment = "center",
    textCase = "none",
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

  // Kiểu dáng cho lớp phủ (hiệu ứng mở từ giữa)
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

  // Bản đồ fontWeight sang giá trị số
  const fontWeightMap: { [key in FontWeightType]: number } = {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  };

  // Kiểu dáng cho văn bản
  const textStyles: React.CSSProperties = {
    textTransform:
      textCase === "uppercase"
        ? "uppercase"
        : textCase === "lowercase"
          ? "lowercase"
          : "none",
    color: textColor,
    fontSize: `${fontSize}px`,
    fontWeight: fontWeightMap[fontWeight] || 400,
    letterSpacing: `${letterSpacing}px`,
    textAlign: textAlignment as "left" | "center" | "right",
    position: "relative",
    zIndex: 1,
    margin: 0,
    display: "flex",
    alignItems: "center",
    justifyContent:
      textAlignment === "left"
        ? "flex-start"
        : textAlignment === "right"
          ? "flex-end"
          : "center",
    height: "100%",
    padding: "0 10px", // Thêm padding để văn bản không sát mép
    wordWrap: "break-word",
  };

  return (
    <div
      style={shapeStyles}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Văn bản hiển thị */}
      {content && <p style={textStyles}>{content}</p>}

      {/* Hiệu ứng hover */}
      {!isEditMode && <div style={overlayStyles}></div>}
    </div>
  );
};

export default ShapeHoverEffectRender;
