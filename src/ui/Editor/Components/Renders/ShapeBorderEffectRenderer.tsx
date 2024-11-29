// components/ShapeBorderEffectRenderer.tsx
import React, { useEffect, useRef, useState } from "react";
import { ShapeBorderEffectType } from "@/types/layout";
import { RenderComponentProps } from "@/types/editor";

const ShapeBorderEffectRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
}) => {
  const {
    shapeType = "rectangle",
    borderColor = "#000000",
    borderWidth = 2,
    backgroundColor = "#ffffff",
    isTransparent = false,
    padding = 10,
  } = data as ShapeBorderEffectType;

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasAppeared, setHasAppeared] = useState(isEditMode);

  useEffect(() => {
    if (isEditMode) {
      // Nếu đang ở chế độ chỉnh sửa, hiển thị đầy đủ
      setHasAppeared(true);
      return;
    }

    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAppeared) {
          setHasAppeared(true);
          observer.unobserve(element);
        }
      },
      {
        root: null, // Sử dụng viewport
        threshold: 0.1, // Kích hoạt khi 10% phần tử xuất hiện
      },
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [hasAppeared, isEditMode]);

  // Tính toán chu vi hoặc độ dài đường viền của hình dạng
  const getPerimeter = () => {
    switch (shapeType) {
      case "circle":
        const radius = 50 - borderWidth / 2; // Điều chỉnh bán kính cho borderWidth
        return 2 * Math.PI * radius;
      case "triangle":
        const sideLength = Math.sqrt(Math.pow(100, 2) + Math.pow(100, 2));
        return 100 + sideLength * 2;
      case "rectangle":
      default:
        return 2 * (100 + 100); // Chu vi hình chữ nhật 100x100
    }
  };

  const perimeter = getPerimeter();

  const strokeDashoffset = hasAppeared ? 0 : perimeter;

  const shapeStyle: React.CSSProperties = {
    fill: isTransparent ? "none" : backgroundColor,
    stroke: borderColor,
    strokeWidth: borderWidth,
    strokeDasharray: perimeter,
    strokeDashoffset: strokeDashoffset,
    transition: "stroke-dashoffset 2s linear",
  };

  const transformStyle = {
    circle: "rotate(-90 50 50)",
    triangle: "rotate(-90 50 50)",
    rectangle: "rotate(-90 50 50)",
  };

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center w-full h-full"
      style={{ padding: `${padding}px`, position: "relative" }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none" // Thêm thuộc tính này
        xmlns="http://www.w3.org/2000/svg"
      >
        {shapeType === "circle" && (
          <circle
            cx="50"
            cy="50"
            r={50 - borderWidth / 2}
            style={shapeStyle}
            transform={transformStyle.circle}
          />
        )}
        {shapeType === "triangle" && (
          <polygon
            points="50,0 100,100 0,100"
            style={shapeStyle}
            transform={transformStyle.triangle}
          />
        )}
        {shapeType === "rectangle" && (
          <rect
            x={borderWidth / 2}
            y={borderWidth / 2}
            width={100 - borderWidth}
            height={100 - borderWidth}
            style={shapeStyle}
            transform={transformStyle.rectangle}
          />
        )}
      </svg>
    </div>
  );
};

export default ShapeBorderEffectRenderer;
