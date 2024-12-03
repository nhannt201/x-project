import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { LineType } from "@/types/layout";

const LineRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const { subtype, backgroundColor, lineThickness } = data as LineType;

  const styles: React.CSSProperties = {
    borderTopStyle: subtype ?? "solid",
    borderTopColor: backgroundColor || "#000000",
    borderTopWidth: lineThickness ? `${lineThickness}px` : "2px",
    width: "100%",
  };

  return <div style={styles}></div>;
};

export default LineRenderer;
