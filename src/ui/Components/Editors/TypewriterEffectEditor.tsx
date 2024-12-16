import React, { useCallback, useEffect } from "react";
import { TypewriterEffectType } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const TypewriterEffectEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    texts = ["Xin chào", "Đây là website của tôi", "Đón chờ những điều mới"],
    typingSpeed = 150,
    deletingSpeed = 100,
    pauseTime = 1000,
    textColor = "#ffffff",
    backgroundColor = "#1f2937",
    fontSize = 40,
    fontWeight = "normal",
  } = data as TypewriterEffectType;

  // Debounce cho các trường màu sắc và font
  const debounceUpdate = useCallback(
    debounce((property: keyof TypewriterEffectType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Danh Sách Văn Bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh Sách Văn Bản:
        </label>
        <textarea
          name="texts"
          value={texts.join("\n")}
          onChange={(e) => {
            const newTexts = e.target.value.split("\n");
            updateData({ texts: newTexts });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          rows={3}
        />
        <p className="text-sm text-gray-500">
          Mỗi dòng sẽ là một chuỗi hiển thị.
        </p>
      </div>

      {/* Chỉnh sửa Tốc độ Gõ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Tốc độ Gõ (ms):
        </label>
        <input
          type="number"
          name="typingSpeed"
          value={typingSpeed}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ typingSpeed: isNaN(value) ? 150 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={10}
        />
      </div>

      {/* Chỉnh sửa Tốc độ Xóa */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Tốc độ Xóa (ms):
        </label>
        <input
          type="number"
          name="deletingSpeed"
          value={deletingSpeed}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ deletingSpeed: isNaN(value) ? 100 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={10}
        />
      </div>

      {/* Chỉnh sửa Thời gian Dừng (Pause) */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời gian Dừng (ms):
        </label>
        <input
          type="number"
          name="pauseTime"
          value={pauseTime}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ pauseTime: isNaN(value) ? 1000 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Màu Chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Chữ:
        </label>
        <input
          type="color"
          name="textColor"
          value={textColor}
          onChange={(e) => {
            debounceUpdate("textColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Màu Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={backgroundColor}
          onChange={(e) => {
            debounceUpdate("backgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Kích Thước Font */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích Thước Font (px):
        </label>
        <input
          type="number"
          name="fontSize"
          value={fontSize}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ fontSize: isNaN(value) ? 40 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Chỉnh sửa Trọng Lượng Font */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Trọng Lượng Font:
        </label>
        <select
          name="fontWeight"
          value={fontWeight}
          onChange={(e) => {
            const value = e.target.value;
            const numericValue = Number(value);
            const validWeights = ["normal", "bold", "bolder", "lighter"];
            if (
              validWeights.includes(value) ||
              (!isNaN(numericValue) &&
                numericValue >= 100 &&
                numericValue <= 900)
            ) {
              updateData({
                fontWeight: (validWeights.includes(value)
                  ? value
                  : numericValue) as TypewriterEffectType["fontWeight"],
              });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="bolder">Đậm hơn</option>
          <option value="lighter">Nhẹ hơn</option>
          <option value="100">100</option>
          <option value="200">200</option>
          <option value="300">300</option>
          <option value="400">400</option>
          <option value="500">500</option>
          <option value="600">600</option>
          <option value="700">700</option>
          <option value="800">800</option>
          <option value="900">900</option>
        </select>
      </div>
    </div>
  );
};

export default TypewriterEffectEditor;
