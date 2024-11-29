import React, { useCallback } from "react";
import { EditorComponentProps } from "@/types/editor";
import { LinkType } from "@/types/layout";
import debounce from "lodash/debounce";

const LinkEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
  pageOptions = [],
}) => {
  const {
    label = "Đường liên kết",
    type = "page",
    pageId = "",
    link = "",
    target = "_self",
    fontSize = 16,
    fontWeight = "normal",
    color = "#000000",
    hoverColor = "#000000",
    underline = false,
  } = data as LinkType;

  // Debounce cập nhật màu sắc để tránh cập nhật liên tục
  const debounceUpdateColor = useCallback(
    debounce((property: keyof LinkType, value: string) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  return (
    <div className="space-y-3">
      {/* Văn bản hiển thị */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Văn bản hiển thị:
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => updateData({ label: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          placeholder="Văn bản liên kết"
        />
      </div>

      {/* Chọn loại liên kết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Liên kết đến:
        </label>
        <select
          value={type}
          onChange={(e) => {
            const selectedType = e.target.value as "page" | "custom";
            if (selectedType === "page") {
              updateData({ type: "page", pageId: "", link: undefined });
            } else {
              updateData({ type: "custom", link: "", pageId: undefined });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="page">Chọn trang từ danh sách</option>
          <option value="custom">Đường dẫn tùy chỉnh</option>
        </select>
      </div>

      {/* Nếu chọn trang, hiển thị dropdown chọn trang */}
      {type === "page" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Chọn trang:
          </label>
          <select
            value={pageId}
            onChange={(e) =>
              updateData({ pageId: e.target.value, link: undefined })
            }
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
      )}

      {/* Nếu chọn đường dẫn tùy chỉnh, hiển thị input để nhập link */}
      {type === "custom" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Đường dẫn:
          </label>
          <input
            type="text"
            value={link}
            onChange={(e) => updateData({ link: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            placeholder="https://example.com"
          />
        </div>
      )}

      {/* Chọn cách mở liên kết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Mở liên kết trong:
        </label>
        <select
          value={target}
          onChange={(e) =>
            updateData({ target: e.target.value as "_self" | "_blank" })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="_self">Trang hiện tại</option>
          <option value="_blank">Tab mới</option>
        </select>
      </div>

      {/* Tùy chỉnh kiểu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích thước chữ (px):
        </label>
        <input
          type="number"
          value={fontSize}
          onChange={(e) =>
            updateData({ fontSize: parseInt(e.target.value) || 16 })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={8}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ đậm chữ:
        </label>
        <select
          value={fontWeight}
          onChange={(e) =>
            updateData({
              fontWeight: e.target.value as
                | "normal"
                | "bold"
                | "bolder"
                | "lighter",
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

      {/* Tùy chỉnh màu sắc */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu chữ:
        </label>
        <input
          type="color"
          value={color}
          onChange={(e) => debounceUpdateColor("color", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu hover:
        </label>
        <input
          type="color"
          value={hoverColor}
          onChange={(e) => debounceUpdateColor("hoverColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Hiệu ứng gạch dưới */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={underline}
          onChange={(e) => updateData({ underline: e.target.checked })}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
        />
        <label className="ml-2 block text-sm text-gray-700">Gạch dưới</label>
      </div>
    </div>
  );
};

export default LinkEditor;
