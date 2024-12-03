import React, { useEffect, useCallback } from "react";
import {
  DateDisplayType,
  DateFormatOptions,
  DateDisplayStyles,
} from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const PostDateDisplayEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
  pageOptions = [],
}) => {
  const {
    pageId = "",
    dateType = "createdAt",
    format = "dddd, D MMMM YYYY", // Định dạng mặc định mới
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

  // Debounce các cập nhật styles để tối ưu hiệu năng
  const debounceUpdateStyles = useCallback(
    debounce((newStyles: Partial<DateDisplayStyles>) => {
      updateData({ styles: { ...styles, ...newStyles } });
    }, 200),
    [styles, updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdateStyles.cancel();
    };
  }, [debounceUpdateStyles]);

  // Handler cập nhật định dạng ngày
  const handleFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedFormat = e.target.value as DateFormatOptions;
    updateData({ format: selectedFormat });
  };

  // Handler cập nhật pageId
  const handlePageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateData({ pageId: e.target.value });
  };

  // Handler cập nhật loại ngày
  const handleDateTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateData({ dateType: e.target.value as "createdAt" | "updatedAt" });
  };

  // Handler cập nhật định dạng tùy chỉnh
  const handleCustomFormatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateData({ customFormat: e.target.value });
  };

  return (
    <div className="space-y-4">
      {/* Chọn trang để hiển thị ngày */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Chọn trang để hiển thị ngày:
        </label>
        <select
          value={pageId}
          onChange={handlePageChange}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="">-- Chọn trang --</option>
          {pageOptions.map((page) => (
            <option key={page.id} value={page.id}>
              {page.title}
            </option>
          ))}
        </select>
      </div>

      {/* Chọn loại ngày (createdAt hoặc updatedAt) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Loại ngày:
        </label>
        <select
          value={dateType}
          onChange={handleDateTypeChange}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="createdAt">Ngày tạo</option>
          <option value="updatedAt">Ngày cập nhật</option>
        </select>
      </div>

      {/* Chọn định dạng ngày */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Định dạng ngày:
        </label>
        <select
          value={format}
          onChange={handleFormatChange}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="DD/MM/YYYY HH:mm">DD/MM/YYYY HH:mm</option>
          <option value="DD/YY/MM hh:mm">DD/YY/MM hh:mm</option>
          <option value="MM-DD-YYYY HH:mm">MM-DD-YYYY HH:mm</option>
          <option value="dddd, D MMMM YYYY">dddd, D MMMM YYYY</option>
          <option value="dddd, D MMMM YYYY, HH:mm:ss">
            dddd, D MMMM YYYY, HH:mm:ss
          </option>
          {/* Định dạng mặc định mới */}
          <option value="custom">Tùy chỉnh</option>
        </select>
      </div>

      {/* Nếu chọn định dạng tùy chỉnh, hiển thị input để nhập định dạng */}
      {format === "custom" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Định dạng tùy chỉnh:
          </label>
          <input
            type="text"
            value={customFormat || ""}
            onChange={handleCustomFormatChange}
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            placeholder="Ví dụ: YYYY/MM/DD HH:mm"
          />
        </div>
      )}

      {/* Tùy chỉnh màu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Màu chữ:
        </label>
        <input
          type="color"
          value={textColor}
          onChange={(e) => debounceUpdateStyles({ textColor: e.target.value })}
          className="mt-1 block w-full"
        />
      </div>

      {/* Tùy chỉnh kích thước font */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Kích thước chữ (px):
        </label>
        <input
          type="number"
          value={fontSize}
          onChange={(e) =>
            updateData({
              styles: { ...styles, fontSize: parseInt(e.target.value) },
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={8}
          max={72}
        />
      </div>

      {/* Tùy chỉnh độ đậm chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Độ đậm chữ:
        </label>
        <select
          value={fontWeight}
          onChange={(e) =>
            debounceUpdateStyles({
              fontWeight: e.target.value as DateDisplayStyles["fontWeight"],
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="bolder">Đậm hơn</option>
          <option value="lighter">Nhẹ hơn</option>
        </select>
      </div>

      {/* Tùy chỉnh màu nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Màu nền:
        </label>
        <input
          type="color"
          value={backgroundColor}
          onChange={(e) =>
            debounceUpdateStyles({ backgroundColor: e.target.value })
          }
          className="mt-1 block w-full"
        />
      </div>

      {/* Tùy chỉnh màu viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Màu viền:
        </label>
        <input
          type="color"
          value={borderColor}
          onChange={(e) =>
            debounceUpdateStyles({ borderColor: e.target.value })
          }
          className="mt-1 block w-full"
        />
      </div>

      {/* Tùy chỉnh độ rộng viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Độ rộng viền (px):
        </label>
        <input
          type="number"
          value={borderWidth}
          onChange={(e) =>
            updateData({
              styles: { ...styles, borderWidth: parseInt(e.target.value) },
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          max={10}
        />
      </div>

      {/* Tùy chỉnh bán kính viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Bán kính viền (px):
        </label>
        <input
          type="number"
          value={borderRadius}
          onChange={(e) =>
            updateData({
              styles: { ...styles, borderRadius: parseInt(e.target.value) },
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          max={50}
        />
      </div>
    </div>
  );
};

export default PostDateDisplayEditor;
