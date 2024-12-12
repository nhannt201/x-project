// components/TextRotatorRenderer.tsx
import React, { useEffect, useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { TextRotatorType } from "@/types/layout";
import styled from "styled-components";
import { motion, AnimatePresence } from "framer-motion";

const Container = styled.div`
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const StyledText = styled(motion.span)<{
  fontSize: number;
  fontWeight: string | number;
  color: string;
  italic: boolean;
  underline: boolean;
  lineThrough: boolean;
  textAlign: "left" | "center" | "right";
}>`
  font-size: ${({ fontSize }) => fontSize}px;
  font-weight: ${({ fontWeight }) => fontWeight};
  color: ${({ color }) => color};
  font-style: ${({ italic }) => (italic ? "italic" : "normal")};
  text-decoration: ${({ underline, lineThrough }) =>
    `${underline ? "underline " : ""}${lineThrough ? "line-through" : ""}`.trim()};
  text-align: ${({ textAlign }) => textAlign};
  position: absolute;
`;

const getAnimationVariants = (
  effect: TextRotatorType["transitionEffect"],
  xDistance: number,
  yDistance: number,
) => {
  switch (effect) {
    case "slide-up":
      return {
        initial: { opacity: 0, y: yDistance },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -yDistance },
      };
    case "slide-down":
      return {
        initial: { opacity: 0, y: -yDistance },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: yDistance },
      };
    case "slide-left":
      return {
        initial: { opacity: 0, x: xDistance },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -xDistance },
      };
    case "slide-right":
      return {
        initial: { opacity: 0, x: -xDistance },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: xDistance },
      };
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
  }
};

const TextRotatorRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
}) => {
  const {
    texts = [],
    textColors = [],
    defaultColor = "#000000",
    interval = 2,
    transitionEffect = "none",
    transitionDuration = 1,
    xDistance = 50,
    yDistance = 50,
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
  }, [texts, interval, loop, isEditMode]);

  const currentText = texts[currentIndex] || "";
  const currentColor = textColors[currentIndex] || defaultColor || color;

  const variants = getAnimationVariants(transitionEffect, xDistance, yDistance);

  return (
    <Container style={{ textAlign }}>
      <AnimatePresence mode="wait">
        <StyledText
          key={currentIndex}
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: transitionDuration }}
          fontSize={fontSize}
          fontWeight={fontWeight}
          color={currentColor}
          italic={italic}
          underline={underline}
          lineThrough={lineThrough}
          textAlign={textAlign}
        >
          {currentText}
        </StyledText>
      </AnimatePresence>
    </Container>
  );
};

export default TextRotatorRenderer;
