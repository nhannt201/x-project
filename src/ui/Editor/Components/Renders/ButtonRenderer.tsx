// src/components/renderers/ButtonRenderer.tsx

import React, { useState } from "react";
import { ComponentType } from "@/types/layout";

type ButtonRendererProps = {
  component: ComponentType;
};

const ButtonRenderer: React.FC<ButtonRendererProps> = ({ component }) => {
  const {
    content,
    backgroundColor,
    textColor,
    borderRadius,
    customWidth,
    customHeight,
    borderColor,
    borderThickness,
    hoverBackgroundColor,
  } = component;

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "100%"
      : `${customHeight}px`;

  // Trạng thái hover
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      style={{
        backgroundColor: isHovered
          ? hoverBackgroundColor || backgroundColor || "#000000"
          : backgroundColor || "#000000",
        color: textColor || "#ffffff",
        borderRadius: borderRadius ? `${borderRadius}px` : "0px", // Mặc định borderRadius là 0
        width: width,
        height: height,
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent", // Mặc định borderThickness là 0
        transition: "background-color 0.3s ease", // Thêm hiệu ứng chuyển đổi màu nền
      }}
      className="p-2 rounded-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {content}
    </button>
  );
};

export default ButtonRenderer;
