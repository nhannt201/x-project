// YouTubeEmbedRenderer.tsx
import React from "react";
import { RenderComponentProps } from "@/types/editor";
import { YouTubeEmbedType } from "@/types/layout";

const YouTubeEmbedRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    url,
    borderRadius,
    customWidth,
    customHeight,
    borderThickness,
    borderColor = "#000000",
  } = data as YouTubeEmbedType;

  // Hàm để xác định và lấy mã video từ URL YouTube
  const getYouTubeEmbedUrl = (youtubeUrl: string): string | null => {
    try {
      const urlObj = new URL(youtubeUrl);
      const hostname = urlObj.hostname.toLowerCase();

      let videoId: string | null = null;

      if (hostname === "youtu.be") {
        videoId = urlObj.pathname.slice(1);
      } else if (
        hostname === "www.youtube.com" ||
        hostname === "youtube.com" ||
        hostname === "m.youtube.com"
      ) {
        videoId = urlObj.searchParams.get("v");
      }

      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    } catch {
      return null;
    }
  };

  const embedUrl = getYouTubeEmbedUrl(url || "");

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "100%"
      : `${customHeight}px`;

  if (!embedUrl) {
    return (
      <div className="text-red-500">
        URL không hợp lệ hoặc không phải là URL YouTube.
      </div>
    );
  }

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
      className="youtube-embed-container"
    >
      <iframe
        src={embedUrl}
        title="YouTube video player"
        width="100%"
        height="100%"
        style={{
          border: "none",
          borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    </div>
  );
};

export default YouTubeEmbedRenderer;
