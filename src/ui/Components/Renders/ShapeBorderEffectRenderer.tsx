// src/components/ShapeBorderEffectRenderer.tsx

import React, { useEffect, useRef, useState } from "react";
import { ShapeBorderEffectType } from "@/types/layout";
import { RenderComponentProps } from "@/types/editor";
import styled, { keyframes, css } from "styled-components";

// Định nghĩa keyframes cho hiệu ứng di chuyển viền
const dashMove = (perimeter: number) => keyframes`
  to {
    stroke-dashoffset: -${perimeter};
  }
`;

// Xác định stroke-dasharray dựa trên hiệu ứng viền
const getStrokeDasharray = (
  borderEffect: string,
  perimeter: number,
): string => {
  switch (borderEffect) {
    case "dashed":
      return `${perimeter / 10} ${perimeter / 10}`;
    case "dotted":
      return `1 ${perimeter / 30}`;
    case "solid":
    default:
      return `${perimeter}`;
  }
};

const StyledSVG = styled.svg`
  width: 100%;
  height: 100%;
`;

type ShapeProps = {
  isTransparent: boolean;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  strokeDashoffset: number;
  strokeDasharray: string;
  transitionTime: number;
  repeatEffect: boolean;
  perimeter: number;
};

// Thêm animation nếu repeatEffect là true
const StyledGroup = styled.g.withConfig({
  shouldForwardProp: (prop) =>
    ![
      "isTransparent",
      "backgroundColor",
      "borderColor",
      "borderWidth",
      "strokeDashoffset",
      "strokeDasharray",
      "transitionTime",
      "repeatEffect",
      "perimeter",
    ].includes(prop),
})<ShapeProps>`
  & > * {
    fill: ${({ isTransparent, backgroundColor }) =>
      isTransparent ? "none" : backgroundColor};
    stroke: ${({ borderColor }) => borderColor};
    stroke-width: ${({ borderWidth }) => borderWidth};
    stroke-dasharray: ${({ strokeDasharray }) => strokeDasharray};
    stroke-dashoffset: ${({ strokeDashoffset }) => strokeDashoffset};
    transition: stroke-dashoffset ${({ transitionTime }) => transitionTime}s
      linear;
    ${({ repeatEffect, perimeter }) =>
      repeatEffect &&
      css`
        animation: ${dashMove(perimeter)} ${perimeter / 100}s linear infinite;
      `}
  }
`;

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
    borderEffect = "solid",
    repeatEffect = false, // Lấy giá trị từ dữ liệu
  } = data as ShapeBorderEffectType;

  const containerRef = useRef<HTMLDivElement>(null);
  const [hasAppeared, setHasAppeared] = useState(isEditMode);

  useEffect(() => {
    if (isEditMode) {
      // Nếu đang ở chế độ chỉnh sửa, hiển thị đầy đủ ngay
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
        root: null,
        threshold: 0.1,
      },
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [hasAppeared, isEditMode]);

  // Tính chu vi
  const getPerimeter = () => {
    switch (shapeType) {
      case "circle": {
        const radius = 50 - borderWidth / 2;
        return 2 * Math.PI * radius;
      }
      case "triangle": {
        // Tam giác đều (vẽ theo points 50,0 100,100 0,100)
        // Chiều dài cạnh:
        const sideLength = Math.sqrt(Math.pow(100, 2) + Math.pow(100, 2));
        return 100 + sideLength * 2;
      }
      case "rectangle":
      default:
        return 2 * (100 + 100);
    }
  };

  const perimeter = getPerimeter();
  const strokeDashoffset = hasAppeared ? 0 : perimeter;
  const strokeDasharray = getStrokeDasharray(borderEffect, perimeter);

  // Các transform xoay để hiệu ứng chạy từ góc 90 độ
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
      <StyledSVG
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <StyledGroup
          isTransparent={isTransparent}
          backgroundColor={backgroundColor}
          borderColor={borderColor}
          borderWidth={borderWidth}
          strokeDashoffset={strokeDashoffset}
          strokeDasharray={strokeDasharray}
          transitionTime={2}
          repeatEffect={repeatEffect} // Truyền giá trị repeatEffect
          perimeter={perimeter} // Truyền giá trị perimeter để sử dụng trong animation
        >
          {shapeType === "circle" && (
            <circle
              cx="50"
              cy="50"
              r={50 - borderWidth / 2}
              transform={transformStyle.circle}
            />
          )}
          {shapeType === "triangle" && (
            <polygon
              points="50,0 100,100 0,100"
              transform={transformStyle.triangle}
            />
          )}
          {shapeType === "rectangle" && (
            <rect
              x={borderWidth / 2}
              y={borderWidth / 2}
              width={100 - borderWidth}
              height={100 - borderWidth}
              transform={transformStyle.rectangle}
            />
          )}
        </StyledGroup>
      </StyledSVG>
    </div>
  );
};

export default ShapeBorderEffectRenderer;
