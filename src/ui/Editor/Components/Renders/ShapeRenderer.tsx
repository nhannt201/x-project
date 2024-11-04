import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { ShapeType } from "@/types/layout";

const ShapeRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const { backgroundColor, customWidth, customHeight, borderRadius } =
    data as ShapeType;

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

  const styles: React.CSSProperties = {
    backgroundColor: backgroundColor || "#ffffff",
    width,
    height,
    borderRadius: constructBorderRadius(),
  };

  return <div style={styles}></div>;
};

export default ShapeRenderer;
