import React, { useCallback, useState } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { ClockType } from "@/types/layout";

const ClockEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const { timeFormat, color, fontSize, fontWeight } = data as ClockType;
  const [clockColor, setClockColor] = useState<string>(color || "#000000");

  // Hàm mới để cập nhật từng phần của ClockType
  const updatePartialData = (partialData: Partial<ClockType>) => {
    updateData({
      ...data,
      ...partialData,
    });
  };

  // Debounce cập nhật màu có thể tái sử dụng
  const debounceUpdateColor = useCallback(
    debounce((newColor: string) => {
      updatePartialData({ color: newColor });
    }, 200),
    [updatePartialData],
  );

  const handleColorChange = (newColor: string) => {
    setClockColor(newColor);
    debounceUpdateColor(newColor);
  };

  // Xử lý sự kiện thay đổi định dạng thời gian (12h/24h)
  const handleTimeFormatChange = (format: string) => {
    updatePartialData({ timeFormat: format as "12h" | "24h" | undefined });
  };

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Định dạng thời gian */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Định dạng thời gian:
        </label>
        <select
          name="timeFormat"
          value={timeFormat || "24h"}
          onChange={(e) => handleTimeFormatChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="24h">24 Giờ</option>
          <option value="12h">12 Giờ</option>
        </select>
      </div>

      {/* Chỉnh sửa Màu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu đồng hồ:
        </label>
        <input
          type="color"
          name="color"
          value={clockColor}
          onChange={(e) => handleColorChange(e.target.value)}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Chỉnh sửa Font Size */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích cỡ chữ (px):
        </label>
        <input
          type="number"
          name="fontSize"
          value={fontSize || 24}
          onChange={(e) => {
            const value = parseInt(e.target.value, 10);
            updatePartialData({ fontSize: isNaN(value) ? 24 : value });
          }}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={10}
        />
      </div>

      {/* Chỉnh sửa Font Weight */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ đậm của chữ:
        </label>
        <select
          name="fontWeight"
          value={fontWeight || "normal"}
          onChange={(e) =>
            updatePartialData({
              fontWeight: e.target.value as
                | "bold"
                | "normal"
                | "lighter"
                | undefined,
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="lighter">Nhẹ</option>
        </select>
      </div>
    </div>
  );
};

export default ClockEditor;
