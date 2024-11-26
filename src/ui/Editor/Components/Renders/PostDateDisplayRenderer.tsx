import React from "react";
import { DateDisplayType } from "@/types/layout";
import dayjs from "dayjs";
import vi from "dayjs/locale/vi"; // Import ngôn ngữ Việt Nam
import localizedFormat from "dayjs/plugin/localizedFormat";
import { RenderComponentProps } from "@/types/editor";

dayjs.extend(localizedFormat);
dayjs.locale(vi);

const PostDateDisplayRenderer: React.FC<RenderComponentProps> = ({
  data,
  pageOptions = [],
}) => {
  const {
    pageId = "",
    dateType = "createdAt",
    format = "dddd, D MMMM YYYY",
    customFormat = "",
    styles = {},
  } = data as DateDisplayType;

  const {
    textColor = "#000000",
    fontSize = 16,
    backgroundColor = "#ffffff",
    borderColor = "#000000",
    borderWidth = 1,
    borderRadius = 4,
    fontWeight = "normal",
  } = styles;

  // Tìm trang được chọn từ pageOptions
  const selectedPage = pageOptions.find((page) => page.id === pageId);

  if (!selectedPage) {
    return (
      <div className="p-4 bg-gray-200 text-gray-700 rounded-md">
        Vui lòng chọn một trang để hiển thị ngày.
      </div>
    );
  }

  // Lấy ngày theo loại đã chọn
  const dateString =
    dateType === "createdAt" ? selectedPage.createdAt : selectedPage.updatedAt;

  // Xử lý định dạng ngày
  const formatDate = (
    dateStr: string,
    formatOption: string,
    customFormatStr?: string,
  ) => {
    const date = dayjs(dateStr);
    if (formatOption === "custom" && customFormatStr) {
      return date.format(customFormatStr);
    }
    return date.format(formatOption);
  };

  const formattedDate =
    format === "custom"
      ? formatDate(dateString, format, customFormat)
      : formatDate(dateString, format);

  return (
    <div
      className="p-4"
      style={{
        color: textColor,
        fontSize: `${fontSize}px`,
        backgroundColor: backgroundColor,
        borderColor: borderColor,
        borderWidth: `${borderWidth}px`,
        borderRadius: `${borderRadius}px`,
        borderStyle: borderWidth > 0 ? "solid" : "none",
        fontWeight: fontWeight,
      }}
    >
      {formattedDate}
    </div>
  );
};

export default PostDateDisplayRenderer;
