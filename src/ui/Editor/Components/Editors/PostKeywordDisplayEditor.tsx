import React, { useEffect, useCallback } from "react";
import {
  KeywordDisplayType,
  KeywordFormatOptions,
  KeywordDisplayStyles,
} from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const PostKeywordDisplayEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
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

  // Debounce các cập nhật styles để tối ưu hiệu năng
  const debounceUpdateStyles = useCallback(
    debounce((newStyles: Partial<KeywordDisplayStyles>) => {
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

  // Hàm lấy danh sách keywords từ trang được chọn
  const getKeywordsFromSelectedPage = (): string[] => {
    const selectedPage = pageOptions.find((page) => page.id === pageId);
    if (selectedPage && selectedPage.keywords) {
      return selectedPage.keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter((keyword) => keyword !== "");
    }
    return [];
  };

  const availableKeywords = getKeywordsFromSelectedPage();

  // Handler cập nhật pageId
  const handlePageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPageId = e.target.value;
    updateData({ pageId: newPageId }); // Không cần reset selectedKeywords vì đã loại bỏ
  };

  // Handler cập nhật định dạng chữ
  const handleFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedFormat = e.target.value as KeywordFormatOptions;
    updateData({ format: selectedFormat });
  };

  return (
    <div className="space-y-4">
      {/* Chọn trang để lấy Keywords */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Chọn trang để lấy Keywords:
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

      {/* Chọn định dạng chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Định dạng chữ:
        </label>
        <select
          value={format}
          onChange={handleFormatChange}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="none">Không thay đổi</option>
          <option value="uppercase">Viết hoa</option>
          <option value="lowercase">Viết thường</option>
          <option value="capitalize">Viết hoa chữ cái đầu</option>
        </select>
      </div>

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
    </div>
  );
};

export default PostKeywordDisplayEditor;
