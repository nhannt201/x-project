import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { ButtonType } from "@/types/layout";

const ButtonRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    content,
    backgroundColor = "#000000",
    textColor,
    borderRadius,
    customWidth,
    customHeight,
    borderColor = "#000000",
    borderThickness,
    hoverBackgroundColor,
    fontSize,
    fontWeight,
  } = data as ButtonType;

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
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        width: width,
        height: height,
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent",
        transition: "background-color 0.3s ease",
        fontSize: fontSize ? `${fontSize}px` : "16px",
        fontWeight: fontWeight || "normal",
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
