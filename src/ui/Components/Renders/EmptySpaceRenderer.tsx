import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { EmptySpaceType } from "@/types/layout";

const EmptySpaceRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const { borderColor, borderThickness, borderRadius } = data as EmptySpaceType;

  return (
    <div
      style={{
        borderColor: borderColor || "transparent",
        borderWidth: borderThickness ? `${borderThickness}px` : "0px",
        borderStyle: borderThickness ? "solid" : "none",
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
      }}
      className="w-full h-full bg-transparent"
    ></div>
  );
};

export default EmptySpaceRenderer;
