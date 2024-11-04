import React from "react";
import { RenderComponentProps } from "@/types/editor";

const LineRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const { subtype, backgroundColor, lineThickness } = data;

  const styles: React.CSSProperties = {
    borderTopStyle: subtype ?? "solid",
    borderTopColor: backgroundColor || "#000000",
    borderTopWidth: lineThickness ? `${lineThickness}px` : "2px",
    width: "100%",
  };

  return <div style={styles}></div>;
};

export default LineRenderer;
