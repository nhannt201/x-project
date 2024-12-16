"use client";

import React from "react";
import { motion } from "framer-motion";
import { RenderComponentProps } from "@/types/editor";
import { ContinuousScrollingBannerType } from "@/types/layout";

const ContinuousScrollingBannerRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode = false,
}) => {
  const {
    text = "Không có gì quý hơn độc lập tự do. ",
    backgroundOption = "gradient",
    backgroundGradient = "linear-gradient(to right, #fcb045, #fd1d1d, #833ab4)",
    backgroundColor = "#fcb045",
    textColor = "#ffffff",
    fontSize = 24,
    fontWeight = "bold",
    scrollDuration = 60,
  } = data as ContinuousScrollingBannerType;

  // Xác định kiểu nền
  const backgroundStyle =
    backgroundOption === "gradient" ? backgroundGradient : backgroundColor;

  // Số lần lặp để đảm bảo nội dung cuộn liên tục
  const repeatCount = 20;

  // Nếu ở chế độ chỉnh sửa, không thực hiện animation
  if (isEditMode) {
    return (
      <div
        className="flex items-center justify-center w-full h-full overflow-hidden whitespace-nowrap relative"
        style={{
          background: backgroundStyle,
          color: textColor,
          fontWeight: fontWeight,
          fontSize: `${fontSize}px`,
          padding: "10px 0",
          position: "relative",
        }}
      >
        {Array(repeatCount)
          .fill(text)
          .map((item, index) => (
            <span key={index} className="mr-0">
              {item}
            </span>
          ))}
      </div>
    );
  }

  // Nếu không ở chế độ chỉnh sửa, thực hiện animation
  return (
    <div
      className="flex items-center justify-center w-full h-full overflow-hidden whitespace-nowrap relative"
      style={{
        background: backgroundStyle,
        color: textColor,
        fontWeight: fontWeight,
        fontSize: `${fontSize}px`,
        padding: "10px 0",
        position: "relative",
      }}
    >
      <motion.div
        className="inline-block"
        animate={{
          x: ["0%", "-100%"], // Di chuyển từ phải sang trái
        }}
        transition={{
          duration: scrollDuration,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {Array(repeatCount)
          .fill(text)
          .map((item, index) => (
            <span key={index} className="mr-0">
              {item}
            </span>
          ))}
      </motion.div>
    </div>
  );
};

export default ContinuousScrollingBannerRenderer;
