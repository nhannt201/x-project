// src/components/renderers/ImageRenderer.tsx

import React, { useState } from "react";
import { ComponentType } from "@/types/layout";

type ImageRendererProps = {
  component: ComponentType;
};

const ImageRenderer: React.FC<ImageRendererProps> = ({ component }) => {
  const {
    src,
    objectFit,
    borderColor,
    borderThickness,
    customWidth,
    customHeight,
    borderRadius,
  } = component;

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "100%"
      : `${customHeight}px`;

  return (
    <div
      style={{
        width: width,
        height: height,
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
      className="rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {src ? (
        <img
          src={src}
          alt="Image Component"
          style={{
            objectFit: objectFit || "cover",
            width: "100%",
            height: "100%",
            transition: "transform 0.3s ease", // Thêm hiệu ứng chuyển đổi nếu cần
          }}
        />
      ) : (
        <span style={{ color: "#999", fontSize: "14px" }}>
          Không có hình ảnh có sẵn
        </span>
      )}
    </div>
  );
};

export default ImageRenderer;
