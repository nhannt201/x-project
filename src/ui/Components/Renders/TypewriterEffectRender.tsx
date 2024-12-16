"use client";

import React, { useState, useEffect } from "react";
import { TypewriterEffectType } from "@/types/layout";
import { RenderComponentProps } from "@/types/editor";

const TypewriterEffectRender: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
}) => {
  const {
    texts = ["Xin chào", "Đây là website của tôi", "Đón chờ những điều mới"],
    typingSpeed = 150,
    deletingSpeed = 100,
    pauseTime = 1000,
    textColor = "#ffffff",
    backgroundColor = "#1f2937",
    fontSize = 40,
    fontWeight = "normal",
  } = data as TypewriterEffectType;

  const [currentText, setCurrentText] = useState<string>("");
  const [textIndex, setTextIndex] = useState<number>(0);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    if (isEditMode) {
      setCurrentText(texts[textIndex]);
      return;
    }

    const handleTyping = () => {
      const fullText = texts[textIndex];
      if (!isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length + 1));
        if (currentText === fullText) {
          setTimeout(() => setIsDeleting(true), pauseTime);
        }
      } else {
        setCurrentText(fullText.substring(0, currentText.length - 1));
        if (currentText === "") {
          setIsDeleting(false);
          setTextIndex((prevIndex) => (prevIndex + 1) % texts.length);
        }
      }
    };

    const typingInterval = setInterval(
      handleTyping,
      isDeleting ? deletingSpeed : typingSpeed,
    );

    return () => clearInterval(typingInterval);
  }, [
    currentText,
    isDeleting,
    textIndex,
    texts,
    typingSpeed,
    deletingSpeed,
    pauseTime,
    isEditMode,
  ]);

  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{
        color: textColor,
        fontSize: `${fontSize}px`,
        fontWeight: fontWeight,
        backgroundColor: backgroundColor,
      }}
    >
      <span>{currentText}</span>
      {!isEditMode && <span className="animate-blink">|</span>}
    </div>
  );
};

export default TypewriterEffectRender;
