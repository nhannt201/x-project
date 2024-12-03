// components/TextRenderer.tsx
import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { TextType } from "@/types/layout";

const TextRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    content,
    textType,
    textColor,
    backgroundColor,
    textStyles,
    fontSize,
    headingLevel,
    textAlignment,
    paragraphSpacing,
    fontWeight, // Thêm fontWeight
    textCase, // Thêm textCase
    lineHeight, // Thêm lineHeight
    letterSpacing, // Thêm letterSpacing
  } = data as TextType;

  // Hàm xác định các lớp TailwindCSS dựa trên textStyles
  const getTextStylesClasses = (): string => {
    if (!textStyles || textStyles.length === 0) return "";

    return textStyles
      .map((style) => {
        switch (style) {
          case "italic":
            return "italic";
          case "underline":
            return "underline";
          case "lineThrough":
            return "line-through";
          default:
            return "";
        }
      })
      .join(" ");
  };

  // Hàm xác định lớp fontWeight từ giá trị fontWeight
  const getFontWeightClass = (): string => {
    switch (fontWeight) {
      case "light":
        return "font-light";
      case "normal":
        return "font-normal";
      case "medium":
        return "font-medium";
      case "semibold":
        return "font-semibold";
      case "bold":
        return "font-bold";
      case "extrabold":
        return "font-extrabold";
      case "black":
        return "font-black";
      default:
        return "font-normal";
    }
  };

  const textStylesClasses = `${getTextStylesClasses()} ${getFontWeightClass()}`;

  // Các lớp TailwindCSS cho các cấp độ Heading
  const headingClasses: { [key: string]: string } = {
    h1: "text-4xl",
    h2: "text-3xl",
    h3: "text-2xl",
    h4: "text-xl",
    h5: "text-lg",
    h6: "text-base",
  };

  // Xác định thẻ Heading
  const HeadingTag = (headingLevel || "h1") as keyof JSX.IntrinsicElements;

  // Kích thước font mặc định chỉ cho Paragraph
  const defaultFontSize = textType === "paragraph" ? 16 : undefined;

  // Các lớp căn lề
  const alignmentClasses = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
    justify: "text-justify",
  };

  const alignmentClass = alignmentClasses[textAlignment || "left"];

  // Các lớp khoảng cách đoạn văn
  const spacingClasses = {
    none: "",
    small: "mb-2",
    medium: "mb-4",
    large: "mb-6",
  };

  const spacingClass = spacingClasses[paragraphSpacing || "none"];

  const style: React.CSSProperties = {
    color: textColor || "#000000",
    backgroundColor: backgroundColor || "transparent",
    fontSize:
      textType === "paragraph"
        ? fontSize
          ? `${fontSize}px`
          : `${defaultFontSize}px`
        : undefined, // Không áp dụng fontSize cho heading
    textTransform:
      textCase === "uppercase"
        ? "uppercase"
        : textCase === "lowercase"
          ? "lowercase"
          : "none", // Áp dụng textCase
    lineHeight: lineHeight ? `${lineHeight}px` : undefined, // Áp dụng lineHeight
    letterSpacing: letterSpacing ? `${letterSpacing}px` : undefined, // Áp dụng letterSpacing
  };

  if (textType === "heading") {
    const baseClasses = headingClasses[headingLevel || "h1"] || "";
    const combinedClasses =
      `${baseClasses} ${textStylesClasses} ${alignmentClass} ${spacingClass} p-1`.trim();

    return (
      <HeadingTag style={style} className={combinedClasses}>
        {content}
      </HeadingTag>
    );
  } else {
    // Nếu là Paragraph
    // Chia nội dung thành các dòng dựa trên ký tự xuống dòng (\n)
    const lines = content ? content.split(/\n/) : [];

    return (
      <>
        {lines.map((line, index) => (
          <p
            key={index}
            style={style}
            className={`${textStylesClasses} ${alignmentClass} ${spacingClass} whitespace-pre-wrap`.trim()}
          >
            {line || "\u00A0"}
          </p>
        ))}
      </>
    );
  }
};

export default TextRenderer;
