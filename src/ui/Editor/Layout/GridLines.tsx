// GridLines.tsx
import React, { memo } from "react";

interface GridLinesProps {
  cols: number;
  rows: number;
  width: number;
  height: number;
  strokeColor?: string;
  strokeWidth?: number;
}

const GridLines: React.FC<GridLinesProps> = ({
  cols,
  rows,
  width,
  height,
  strokeColor = "#ccc",
  strokeWidth = 1,
}) => {
  const verticalLines = [];
  const horizontalLines = [];

  const colWidth = width / cols;
  const rowHeight = height / rows;

  // Tạo các đường thẳng dọc
  for (let i = 1; i < cols; i++) {
    const x = i * colWidth;
    verticalLines.push(
      <line
        key={`v-${i}`}
        x1={x}
        y1={0}
        x2={x}
        y2={height}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />,
    );
  }

  // Tạo các đường thẳng ngang
  for (let j = 1; j < rows; j++) {
    const y = j * rowHeight;
    horizontalLines.push(
      <line
        key={`h-${j}`}
        x1={0}
        y1={y}
        x2={width}
        y2={y}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />,
    );
  }

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none", // Để không chặn sự kiện chuột
        zIndex: 5, // Đảm bảo các đường nằm dưới các thành phần khác
      }}
    >
      {/* Đường thẳng dọc */}
      {verticalLines}

      {/* Đường thẳng ngang */}
      {horizontalLines}
    </svg>
  );
};

export default memo(GridLines);
