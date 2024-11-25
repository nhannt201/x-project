import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { MapEmbedType } from "@/types/layout";
import { GoogleMapsEmbed } from "@next/third-parties/google";

const MapEmbedRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    query = "Vietnam",
    zoom = "14",
    maptype = "roadmap",
    language = "vi",
    region = "VN",
    borderRadius = 0,
    borderThickness = 0,
    borderColor = "#000000",
    height = 400,
  } = data as MapEmbedType;

  // Kiểm tra tính hợp lệ của đầu vào
  const coordPattern = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/;
  const isCoordinates = coordPattern.test(query);
  const isPlace = !isCoordinates && query.trim().length > 0;

  if (!isCoordinates && !isPlace) {
    return (
      <div className="text-red-500">
        Đầu vào không hợp lệ. Vui lòng nhập địa điểm hoặc tọa độ hợp lệ.
      </div>
    );
  }

  return (
    <div
      style={{
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent",
      }}
    >
      <GoogleMapsEmbed
        apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
        height={height}
        width="100%"
        mode={"place"}
        q={query}
        zoom={zoom}
        maptype={maptype}
        language={language}
        region={region}
        style={
          borderRadius || borderThickness || borderColor
            ? `border-radius: ${borderRadius}px; border: ${borderThickness || 0}px solid ${borderColor};`
            : undefined
        }
        allowfullscreen={true}
        loading="lazy"
      />
    </div>
  );
};

export default MapEmbedRenderer;
