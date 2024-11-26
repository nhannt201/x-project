import React, { useEffect, useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { ClockType } from "@/types/layout";

// Hàm định dạng thời gian
const getFormattedTime = (date: Date, format: string | undefined) => {
  return format === "12h"
    ? date.toLocaleTimeString("en-US", { hour12: true })
    : date.toLocaleTimeString("en-US", { hour12: false });
};

const ClockRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
}) => {
  const { timeFormat, color, fontSize, fontWeight } = data as ClockType;

  // State để lưu trữ thời gian hiện tại
  const [currentTime, setCurrentTime] = useState<string>(() =>
    getFormattedTime(new Date(), timeFormat),
  );

  useEffect(() => {
    if (isEditMode) return;

    // Cập nhật thời gian mỗi giây
    const intervalId = setInterval(() => {
      setCurrentTime(getFormattedTime(new Date(), timeFormat));
    }, 1000);

    // Xóa bỏ interval khi component bị hủy
    return () => {
      clearInterval(intervalId);
    };
  }, [timeFormat]); // Mỗi khi timeFormat thay đổi, useEffect sẽ thiết lập lại interval

  // Định dạng CSS cho đồng hồ
  const styles: React.CSSProperties = {
    color: color || "#000000",
    fontSize: fontSize ? `${fontSize}px` : "24px",
    fontWeight: fontWeight || "normal",
  };

  return <div style={styles}>{currentTime}</div>;
};

export default ClockRenderer;
