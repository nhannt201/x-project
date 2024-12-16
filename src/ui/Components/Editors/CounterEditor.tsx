import React, { useCallback, useEffect } from "react";
import { CounterType, FontWeight } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const CounterEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    targetNumber,
    duration,
    textColor,
    backgroundColor,
    fontSize,
    fontWeight,
  } = data as CounterType;

  // Hàm cập nhật dữ liệu với debounce chỉ dành cho các trường màu sắc
  const debounceUpdate = useCallback(
    debounce((property: keyof CounterType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Thiết lập giá trị mặc định
  useEffect(() => {
    const defaultValues: Partial<CounterType> = {};

    if (targetNumber === undefined || targetNumber === null) {
      defaultValues.targetNumber = 50000;
    }
    if (duration === undefined || duration === null) {
      defaultValues.duration = 500;
    }
    if (textColor === undefined || textColor === null) {
      defaultValues.textColor = "#ffffff";
    }
    if (backgroundColor === undefined || backgroundColor === null) {
      defaultValues.backgroundColor = "#1f2937"; // Màu nền mặc định (gray-800)
    }
    if (fontSize === undefined || fontSize === null) {
      defaultValues.fontSize = 48;
    }
    if (fontWeight === undefined || fontWeight === null) {
      defaultValues.fontWeight = "bold";
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [
    data,
    updateData,
    targetNumber,
    duration,
    textColor,
    backgroundColor,
    fontSize,
    fontWeight,
  ]);

  // Xử lý thay đổi các trường không phải màu sắc
  const handleNumberChange = (property: keyof CounterType, value: string) => {
    const numericValue = parseInt(value);
    if (!isNaN(numericValue)) {
      updateData({ [property]: numericValue });
    }
  };

  const handleFontWeightChange = (value: string) => {
    const validWeights = ["normal", "bold", "bolder", "lighter"];
    const numericValue = Number(value);
    if (
      validWeights.includes(value) ||
      (!isNaN(numericValue) && numericValue >= 100 && numericValue <= 900)
    ) {
      updateData({
        fontWeight: (validWeights.includes(value)
          ? value
          : numericValue) as FontWeight,
      });
    }
  };

  // Xử lý thay đổi các trường màu sắc với debounce
  const handleColorChange = (property: keyof CounterType, value: string) => {
    debounceUpdate(property, value);
  };

  return (
    <div className="space-y-4">
      {/* Số Đếm Đến */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Số Đếm Đến:
        </label>
        <input
          type="number"
          name="targetNumber"
          value={targetNumber || 50000}
          onChange={(e) => handleNumberChange("targetNumber", e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Thời Gian Đếm */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời Gian Đếm (ms):
        </label>
        <input
          type="number"
          name="duration"
          value={duration || 500}
          onChange={(e) => handleNumberChange("duration", e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Màu Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={backgroundColor || "#1f2937"}
          onChange={(e) => handleColorChange("backgroundColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu Chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Chữ:
        </label>
        <input
          type="color"
          name="textColor"
          value={textColor || "#ffffff"}
          onChange={(e) => handleColorChange("textColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Kích Thước Font */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích Thước Font (px):
        </label>
        <input
          type="number"
          name="fontSize"
          value={fontSize || 48}
          onChange={(e) => handleNumberChange("fontSize", e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Trọng Lượng Font */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Trọng Lượng Font:
        </label>
        <select
          name="fontWeight"
          value={fontWeight || "bold"}
          onChange={(e) => handleFontWeightChange(e.target.value)}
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

export default CounterEditor;
