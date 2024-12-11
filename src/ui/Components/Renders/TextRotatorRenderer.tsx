import React, { useEffect, useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { TextRotatorType } from "@/types/layout";
import styled, { keyframes, css } from "styled-components";

// Keyframes cho văn bản mới xuất hiện
const slideUpNew = keyframes`
  0% { transform: translateY(100%); opacity: 0; }
  100% { transform: translateY(0%); opacity: 1; }
`;

const slideDownNew = keyframes`
  0% { transform: translateY(-100%); opacity: 0; }
  100% { transform: translateY(0%); opacity: 1; }
`;

const slideLeftNew = keyframes`
  0% { transform: translateX(100%); opacity: 0; }
  100% { transform: translateX(0%); opacity: 1; }
`;

const slideRightNew = keyframes`
  0% { transform: translateX(-100%); opacity: 0; }
  100% { transform: translateX(0%); opacity: 1; }
`;

const Container = styled.div`
  position: relative;
  overflow: hidden;
  width: 100%;
`;

const AnimatedText = styled.div<{
  effect: "none" | "slide-up" | "slide-down" | "slide-left" | "slide-right";
  duration: number;
}>`
  position: relative;
  ${({ effect, duration }) =>
    effect !== "none" &&
    css`
      animation: ${duration}s forwards ease-in-out
        ${effect === "slide-up"
          ? slideUpNew
          : effect === "slide-down"
            ? slideDownNew
            : effect === "slide-left"
              ? slideLeftNew
              : effect === "slide-right"
                ? slideRightNew
                : ""};
    `};
`;

const TextRotatorRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
}) => {
  const {
    texts = [],
    interval = 2,
    transitionEffect = "none",
    fontSize = 16,
    fontWeight = "normal",
    color = "#000000",
    italic = false,
    underline = false,
    lineThrough = false,
    textAlign = "left",
    loop = true,
  } = data as TextRotatorType;

  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    if (isEditMode) return;

    if (texts.length <= 1 && !loop) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1;
        if (next >= texts.length) {
          return loop ? 0 : prev;
        }
        return next;
      });
    }, interval * 1000);

    return () => clearInterval(timer);
  }, [texts, interval, loop]);

  const textStyle: React.CSSProperties = {
    fontSize: `${fontSize}px`,
    fontWeight: fontWeight as React.CSSProperties["fontWeight"],
    color: color,
    fontStyle: italic ? "italic" : "normal",
    textDecoration:
      `${underline ? "underline" : ""} ${lineThrough ? "line-through" : ""}`.trim(),
    textAlign: textAlign as React.CSSProperties["textAlign"],
  };

  const currentText = texts[currentIndex] || "";

  return (
    <Container style={{ textAlign }}>
      <AnimatedText
        key={currentIndex} // Mỗi lần currentIndex đổi, AnimatedText remount => animation chạy lại
        effect={transitionEffect}
        duration={0.5}
        style={textStyle}
      >
        {currentText}
      </AnimatedText>
    </Container>
  );
};

export default TextRotatorRenderer;
