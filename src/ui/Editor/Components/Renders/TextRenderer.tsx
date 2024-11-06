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
  } = data as TextType;

  // Hàm xác định các lớp TailwindCSS dựa trên textStyles
  const getTextStylesClasses = (): string => {
    if (!textStyles || textStyles.length === 0) return "";

    return textStyles
      .map((style) => {
        switch (style) {
          case "bold":
            return "font-bold";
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

  const textStylesClasses = getTextStylesClasses();

  // Các lớp TailwindCSS cho các cấp độ Heading
  const headingClasses: { [key: string]: string } = {
    h1: "text-4xl font-bold",
    h2: "text-3xl font-bold",
    h3: "text-2xl font-bold",
    h4: "text-xl font-semibold",
    h5: "text-lg font-semibold",
    h6: "text-base font-medium",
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

  // Styles động
  const style: React.CSSProperties = {
    color: textColor || "#000000",
    backgroundColor: backgroundColor || "transparent",
    fontSize:
      textType === "paragraph"
        ? fontSize
          ? `${fontSize}px`
          : `${defaultFontSize}px`
        : undefined, // Không áp dụng fontSize cho heading
  };

  if (textType === "heading") {
    const baseClasses = headingClasses[headingLevel || "h1"] || "";
    const combinedClasses =
      `${baseClasses} ${textStylesClasses} ${alignmentClass} ${spacingClass}`.trim();

    return (
      <HeadingTag style={style} className={combinedClasses}>
        {content}
      </HeadingTag>
    );
  } else {
    // Nếu là Paragraph
    // Chia nội dung thành các đoạn văn dựa trên hai ký tự xuống dòng (\n\n)
    const paragraphs = content ? content.split(/\n{2,}/) : [];

    return (
      <>
        {paragraphs.map((para, index) => (
          <p
            key={index}
            style={style}
            className={`${textStylesClasses} ${alignmentClass} ${
              index !== paragraphs.length - 1 ? spacingClass : ""
            } whitespace-pre-wrap`.trim()}
          >
            {para}
          </p>
        ))}
      </>
    );
  }
};

export default TextRenderer;
