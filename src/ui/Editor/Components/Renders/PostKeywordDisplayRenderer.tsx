import React from "react";
import { KeywordDisplayType } from "@/types/layout";
import { RenderComponentProps } from "@/types/editor";
import { PageOption } from "@/types/page";

const PostKeywordDisplayRenderer: React.FC<RenderComponentProps> = ({
  data,
  pageOptions = [],
}) => {
  const {
    pageId = "",
    format = "none",
    styles = {},
  } = data as KeywordDisplayType;

  const {
    textColor = "#000000",
    backgroundColor = "#e0e0e0",
    borderColor = "#000000",
    borderWidth = 1,
    borderRadius = 4,
    fontSize = 14,
  } = styles;

  // Tìm trang được chọn từ pageOptions
  const selectedPage = pageOptions.find(
    (page) => page.id === pageId,
  ) as PageOption;

  if (!selectedPage) {
    return (
      <div className="p-4 bg-gray-200 text-gray-700 rounded-md">
        Vui lòng chọn một trang để hiển thị keywords.
      </div>
    );
  }

  // Lấy danh sách keywords từ trang được chọn
  const availableKeywords = selectedPage.keywords
    .split(",")
    .map((keyword) => keyword.trim())
    .filter((keyword) => keyword !== "");

  // Hàm xử lý định dạng chữ
  const formatKeyword = (name: string): string => {
    switch (format) {
      case "uppercase":
        return name.toUpperCase();
      case "lowercase":
        return name.toLowerCase();
      case "capitalize":
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      case "none":
      default:
        return name;
    }
  };

  if (availableKeywords.length === 0) {
    return (
      <div className="p-4 bg-gray-200 text-gray-700 rounded-md">
        Không có keywords để hiển thị.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {availableKeywords.map((keyword, index) => (
        <span
          key={index}
          className="inline-block px-2 py-1"
          style={{
            color: textColor,
            backgroundColor: backgroundColor,
            borderColor: borderColor,
            borderWidth: `${borderWidth}px`,
            borderRadius: `${borderRadius}px`,
            fontSize: `${fontSize}px`,
            borderStyle: borderWidth > 0 ? "solid" : "none",
          }}
        >
          {formatKeyword(keyword)}
        </span>
      ))}
    </div>
  );
};

export default PostKeywordDisplayRenderer;
