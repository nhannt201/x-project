// src/components/renderers/ImageRenderer.tsx

import React, { useState } from "react";
import Image from "next/image";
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
    priority,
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

  const [isLoading, setIsLoading] = useState(true);

  return (
    <div
      style={{
        width: width,
        height: height,
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent",
        position: "relative", // Đảm bảo Image với fill hoạt động đúng
        overflow: "hidden",
      }}
      className="rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {/* Skeleton Loading */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
      )}

      {/* Hiển thị Image nếu src tồn tại */}
      {src ? (
        <Image
          src={src}
          alt="Image Component"
          fill
          style={{ objectFit: objectFit || "cover" }}
          onLoad={() => setIsLoading(false)}
          sizes="(max-width: 768px) 100vw,
                 (max-width: 1200px) 50vw,
                 33vw" // Thêm sizes để cải thiện hiệu suất
          priority={priority} // Thêm priority nếu cần
        />
      ) : (
        <span className="flex items-center justify-center w-full h-full text-gray-500 text-sm">
          Không có hình ảnh có sẵn
        </span>
      )}
    </div>
  );
};

export default ImageRenderer;
