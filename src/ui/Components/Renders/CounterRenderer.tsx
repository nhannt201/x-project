"use client";

import React, { useEffect, useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { CounterType } from "@/types/layout";

const CounterRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode = false,
}) => {
  const {
    targetNumber = 50000,
    duration = 500,
    textColor = "#ffffff",
    backgroundColor = "#1f2937",
    fontSize = 48,
    fontWeight = "bold",
  } = data as CounterType;

  const [count, setCount] = useState<number>(0); // Giá trị hiện tại của số đếm

  useEffect(() => {
    if (isEditMode) {
      // Nếu đang ở chế độ edit, hiển thị ngay giá trị cuối cùng
      setCount(targetNumber);
      return; // Không thực hiện animation
    }

    // Nếu không ở chế độ edit, thực hiện animation đếm
    setCount(0); // Reset giá trị đếm trước khi bắt đầu
    const startTime = performance.now(); // Thời điểm bắt đầu

    const step = (currentTime: number) => {
      const progress = Math.min((currentTime - startTime) / duration, 1); // Tính phần trăm hoàn thành
      setCount(Math.floor(progress * targetNumber)); // Cập nhật giá trị đếm
      if (progress < 1) {
        requestAnimationFrame(step); // Tiếp tục nếu chưa hoàn thành
      }
    };

    requestAnimationFrame(step); // Bắt đầu đếm

    // Cleanup khi component bị unmount hoặc khi targetNumber/duration thay đổi
    return () => {
      setCount(0);
    };
  }, [targetNumber, duration, isEditMode]);

  return (
    <div
      className="flex items-center justify-center w-full h-full"
      style={{ backgroundColor }}
    >
      <span
        className="font-bold"
        style={{
          color: textColor,
          fontSize: `${fontSize}px`,
          fontWeight: fontWeight,
        }}
      >
        {count.toLocaleString()} {/* Hiển thị số với dấu phẩy */}
      </span>
    </div>
  );
};

export default CounterRenderer;
