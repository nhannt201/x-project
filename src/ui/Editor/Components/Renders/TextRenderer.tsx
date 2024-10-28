// src/components/renderers/TextRenderer.tsx

import React from "react";
import { ComponentType } from "@/types/layout";

type TextRendererProps = {
  component: ComponentType;
};

const TextRenderer: React.FC<TextRendererProps> = ({ component }) => {
  const {
    content,
    textType,
    textColor,
    backgroundColor,
    textStyles,
    fontSize,
    headingLevel,
  } = component;

  // Xác định các lớp TailwindCSS dựa trên textStyles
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
          case "line-through":
            return "line-through";
          default:
            return "";
        }
      })
      .join(" ");
  };

  const textStylesClasses = getTextStylesClasses();

  // Xác định các lớp TailwindCSS cho Heading
  const headingClasses: { [key: string]: string } = {
    h1: "text-4xl font-bold",
    h2: "text-3xl font-bold",
    h3: "text-2xl font-bold",
    h4: "text-xl font-semibold",
    h5: "text-lg font-semibold",
    h6: "text-base font-medium",
  };

  // Xác định HeadingTag
  const HeadingTag = (headingLevel || "h1") as keyof JSX.IntrinsicElements;

  // Xác định fontSize mặc định chỉ cho Paragraph
  const defaultFontSize = textType === "heading" ? undefined : 16;

  // Áp dụng các lớp TailwindCSS và styles động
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
    const combinedClasses = `${baseClasses} ${textStylesClasses}`.trim();

    return (
      <HeadingTag style={style} className={combinedClasses}>
        {content}
      </HeadingTag>
    );
  } else {
    // Nếu là Paragraph
    return (
      <p style={style} className={textStylesClasses}>
        {content}
      </p>
    );
  }
};

export default TextRenderer;
