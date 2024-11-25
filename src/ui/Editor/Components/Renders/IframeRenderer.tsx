import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { IframeType } from "@/types/layout";

const IframeRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    url,
    borderRadius,
    customWidth,
    customHeight,
    borderThickness,
    borderColor,
  } = data as IframeType;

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
        overflow: "hidden",
      }}
      className="iframe-container"
    >
      {url ? (
        <iframe
          src={url}
          title="Embedded Content"
          width="100%"
          height="100%"
          style={{
            border: "none",
            borderRadius: borderRadius ? `${borderRadius}px` : "0px",
          }}
          allowFullScreen
          loading={"lazy"}
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      ) : (
        <div className="text-red-500">
          Vui lòng nhập URL hợp lệ để nhúng nội dung.
        </div>
      )}
    </div>
  );
};

export default IframeRenderer;
