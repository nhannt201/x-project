// ShapeRenderer.tsx
import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { ShapeType } from "@/types/layout";

// Hàm chuyển đổi màu hex sang rgba với kiểm tra thêm
const hexToRGBA = (hex: string, opacity: number): string => {
  let cleanedHex = hex.trim().replace(/^#/, "");

  // Xử lý các mã màu ngắn (3 ký tự) thành dài (6 ký tự)
  if (cleanedHex.length === 3) {
    cleanedHex = cleanedHex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  // Kiểm tra độ dài của chuỗi hex sau khi làm sạch
  if (cleanedHex.length !== 6) {
    console.warn(`Invalid hex color: ${hex}. Falling back to #000000.`);
    cleanedHex = "000000"; // Mặc định về đen nếu không hợp lệ
  }

  const bigint = parseInt(cleanedHex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  // Đảm bảo opacity nằm trong khoảng từ 0 đến 1
  const clampedOpacity = Math.max(0, Math.min(opacity, 1));

  return `rgba(${r}, ${g}, ${b}, ${clampedOpacity})`;
};

const ShapeRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    backgroundColor = "#000000",
    backgroundOpacity = 1,
    hoverEnabled = true, // Thuộc tính bật/tắt hover
    hoverColor = "#000000",
    hoverOpacity = 1,
    customWidth,
    customHeight,
    borderRadius,
    borderColor = "#000000", // Màu viền mặc định
    borderWidth = 1, // Độ dày viền mặc định
  } = data as ShapeType;

  const [isHovered, setIsHovered] = useState(false);

  // Helper function to determine CSS size
  const getSize = (size: number | "auto" | undefined): string => {
    if (size === "auto" || size === undefined) return "100%";
    return `${size}px`;
  };

  // Determine width and height based on customWidth and customHeight
  const width = getSize(customWidth);
  const height = getSize(customHeight);

  // Build border-radius string from individual values
  const constructBorderRadius = () => {
    if (!borderRadius) return "0";

    const { topLeft, topRight, bottomRight, bottomLeft } = borderRadius;

    // Provide default values if any corner is undefined (extra safety)
    const tl = topLeft ? `${topLeft.value}${topLeft.unit}` : "0";
    const tr = topRight ? `${topRight.value}${topRight.unit}` : "0";
    const br = bottomRight ? `${bottomRight.value}${bottomRight.unit}` : "0";
    const bl = bottomLeft ? `${bottomLeft.value}${bottomLeft.unit}` : "0";

    return `${tl} ${tr} ${br} ${bl}`;
  };

  // Tính toán màu nền dựa trên trạng thái hover
  const computedBackgroundColor =
    isHovered && hoverEnabled
      ? hexToRGBA(hoverColor, hoverOpacity)
      : hexToRGBA(backgroundColor, backgroundOpacity);

  // Thêm log để kiểm tra giá trị màu nền
  console.log("Computed Background Color:", computedBackgroundColor);

  const styles: React.CSSProperties = {
    backgroundColor: computedBackgroundColor,
    width,
    height,
    borderRadius: constructBorderRadius(),
    border: `${borderWidth}px solid ${borderColor}`, // Thêm viền
    transition: "background-color 0.3s ease, border 0.3s ease",
  };

  return (
    <div
      style={styles}
      onMouseEnter={() => {
        if (hoverEnabled) setIsHovered(true);
      }}
      onMouseLeave={() => {
        if (hoverEnabled) setIsHovered(false);
      }}
    ></div>
  );
};

export default ShapeRenderer;
