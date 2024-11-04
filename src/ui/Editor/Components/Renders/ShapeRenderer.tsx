import React from "react";
import { RenderComponentProps } from "@/types/editor";

const ShapeRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    shapeType,
    backgroundColor,
    borderRadius,
    customWidth,
    customHeight,
  } = data;

  // Helper function to determine CSS size
  const getSize = (size: number | "auto" | undefined): string => {
    if (size === "auto" || size === undefined) return "100%";
    return `${size}px`;
  };

  // Xác định width và height dựa trên giá trị customWidth và customHeight
  const width = getSize(customWidth);
  const height =
    shapeType === "square" && width !== "100%" ? width : getSize(customHeight);

  // Xác định borderRadius dựa trên shapeType
  const computedBorderRadius: string | number =
    shapeType === "circle"
      ? "50%"
      : borderRadius !== undefined
        ? `${borderRadius}px`
        : 0;

  const styles: React.CSSProperties = {
    backgroundColor: backgroundColor || "#000000",
    width,
    height,
    borderRadius: computedBorderRadius,
  };

  return <div style={styles}></div>;
};

export default ShapeRenderer;
