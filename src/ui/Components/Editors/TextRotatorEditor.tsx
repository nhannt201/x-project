// components/TextRotatorEditor.tsx
import React, { useCallback, useEffect } from "react";
import { TextRotatorType, FontWeight } from "@/types/layout";
import { EditorComponentProps } from "@/types/editor";
import debounce from "lodash/debounce";

const TextRotatorEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    texts,
    textColors,
    defaultColor,
    interval,
    transitionEffect,
    transitionDuration,
    xDistance,
    yDistance,
    fontSize,
    fontWeight,
    color,
    italic,
    underline,
    lineThrough,
    textAlign,
    loop,
  } = data as TextRotatorType;

  // Đảm bảo giá trị mặc định
  useEffect(() => {
    const defaultValues: Partial<TextRotatorType> = {};
    if (!texts || texts.length === 0) {
      defaultValues.texts = ["Văn bản 1", "Văn bản 2", "Văn bản 3"];
    }
    if (textColors && texts && textColors.length < texts.length) {
      defaultValues.textColors = [
        ...(textColors || []),
        ...Array(texts.length - (textColors?.length || 0)).fill(
          defaultColor || "#000000",
        ),
      ];
    }
    if (!textColors) {
      defaultValues.textColors = texts?.map(() => defaultColor || "#000000");
    }
    if (defaultColor === undefined || defaultColor === null) {
      defaultValues.defaultColor = "#000000";
    }
    if (interval === undefined || interval === null) {
      defaultValues.interval = 2; // giây
    }
    if (!transitionEffect) {
      defaultValues.transitionEffect = "none";
    }
    if (transitionDuration === undefined || transitionDuration === null) {
      defaultValues.transitionDuration = 1; // giây
    }
    if (xDistance === undefined || xDistance === null) {
      defaultValues.xDistance = 50; // default x distance
    }
    if (yDistance === undefined || yDistance === null) {
      defaultValues.yDistance = 50; // default y distance
    }
    if (fontSize === undefined || fontSize === null) {
      defaultValues.fontSize = 16;
    }
    if (fontWeight === undefined || fontWeight === null) {
      defaultValues.fontWeight = "normal";
    }
    if (color === undefined || color === null) {
      defaultValues.color = "#000000";
    }
    if (italic === undefined || italic === null) {
      defaultValues.italic = false;
    }
    if (underline === undefined || underline === null) {
      defaultValues.underline = false;
    }
    if (lineThrough === undefined || lineThrough === null) {
      defaultValues.lineThrough = false;
    }
    if (!textAlign) {
      defaultValues.textAlign = "left";
    }
    if (loop === undefined || loop === null) {
      defaultValues.loop = true;
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [
    texts,
    textColors,
    defaultColor,
    interval,
    transitionEffect,
    transitionDuration,
    xDistance,
    yDistance,
    fontSize,
    fontWeight,
    color,
    italic,
    underline,
    lineThrough,
    textAlign,
    loop,
    updateData,
  ]);

  const debounceUpdate = useCallback(
    debounce((property: keyof TextRotatorType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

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

  const handleFontSizeChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    updateData({
      fontSize: isNaN(numericValue) ? 16 : numericValue,
    });
  };

  const handleIntervalChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseFloat(value) : value;
    updateData({
      interval: isNaN(numericValue) ? 2 : numericValue,
    });
  };

  const handleTransitionDurationChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseFloat(value) : value;
    updateData({
      transitionDuration: isNaN(numericValue) ? 1 : numericValue,
    });
  };

  const handleXDistanceChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    updateData({
      xDistance: isNaN(numericValue) ? 50 : numericValue,
    });
  };

  const handleYDistanceChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    updateData({
      yDistance: isNaN(numericValue) ? 50 : numericValue,
    });
  };

  const handleTextsChange = (index: number, val: string) => {
    const currentTexts = texts || [];
    const newTexts = [...currentTexts];
    newTexts[index] = val;
    updateData({ texts: newTexts });
  };

  const handleTextColorChange = (index: number, val: string) => {
    const currentTextColors = textColors || [];
    const newTextColors = [...currentTextColors];
    newTextColors[index] = val;
    debounceUpdate("textColors", newTextColors);
  };

  const handleDefaultColorChange = (val: string) => {
    debounceUpdate("defaultColor", val);
    // Cập nhật màu cho các văn bản chưa có màu
    if (!textColors || textColors.length < (texts?.length || 0)) {
      const updatedTextColors = (textColors || []).map((tc) => tc || val);
      updateData({ textColors: updatedTextColors });
    }
  };

  const addText = () => {
    const currentTexts = texts || [];
    const currentTextColors = textColors || [];
    updateData({
      texts: [...currentTexts, `Văn bản ${currentTexts.length + 1}`],
      textColors: [...currentTextColors, defaultColor || "#000000"],
    });
  };

  const removeText = (index: number) => {
    const currentTexts = texts || [];
    const currentTextColors = textColors || [];
    if (currentTexts.length > 1) {
      const newTexts = currentTexts.filter((_, i) => i !== index);
      const newTextColors = currentTextColors.filter((_, i) => i !== index);
      updateData({ texts: newTexts, textColors: newTextColors });
    }
  };

  return (
    <div className="space-y-4">
      {/* Danh sách văn bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh sách văn bản:
        </label>
        {texts &&
          texts.map((txt, idx) => (
            <div key={idx} className="flex items-center space-x-2 mt-1">
              <input
                type="text"
                value={txt}
                onChange={(e) => handleTextsChange(idx, e.target.value)}
                className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
              />
              <input
                type="color"
                value={
                  textColors && textColors[idx]
                    ? textColors[idx]
                    : defaultColor || "#000000"
                }
                onChange={(e) => handleTextColorChange(idx, e.target.value)}
                className="w-10 h-10 p-0 border-none"
                title="Chọn màu văn bản"
              />
              {texts.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeText(idx)}
                  className="text-red-600 text-sm"
                >
                  Xóa
                </button>
              )}
            </div>
          ))}
        <button
          type="button"
          onClick={addText}
          className="mt-2 text-blue-600 text-sm"
        >
          Thêm văn bản
        </button>
      </div>

      {/* Màu mặc định */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu mặc định:
        </label>
        <input
          type="color"
          value={defaultColor || "#000000"}
          onChange={(e) => handleDefaultColorChange(e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Thời gian hiển thị (giây) */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời gian hiển thị (giây):
        </label>
        <input
          type="number"
          step="0.1"
          value={interval || 2}
          onChange={(e) => handleIntervalChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
          min={0.1}
        />
      </div>

      {/* Thời gian hiệu ứng chuyển đổi (giây) */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời gian hiệu ứng chuyển đổi (giây):
        </label>
        <input
          type="number"
          step="0.1"
          value={transitionDuration || 1}
          onChange={(e) => handleTransitionDurationChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
          min={0.1}
        />
      </div>

      {/* Khoảng cách X */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng cách X (px):
        </label>
        <input
          type="number"
          step="1"
          value={xDistance || 50}
          onChange={(e) => handleXDistanceChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
          min={0}
        />
      </div>

      {/* Khoảng cách Y */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng cách Y (px):
        </label>
        <input
          type="number"
          step="1"
          value={yDistance || 50}
          onChange={(e) => handleYDistanceChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
          min={0}
        />
      </div>

      {/* Hiệu ứng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng chuyển đổi:
        </label>
        <select
          value={transitionEffect || "none"}
          onChange={(e) =>
            updateData({
              transitionEffect: e.target.value as
                | "none"
                | "slide-up"
                | "slide-down"
                | "slide-left"
                | "slide-right",
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
        >
          <option value="none">Không</option>
          <option value="slide-up">Trượt lên</option>
          <option value="slide-down">Trượt xuống</option>
          <option value="slide-left">Trượt sang trái</option>
          <option value="slide-right">Trượt sang phải</option>
        </select>
      </div>

      {/* Cỡ chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Cỡ chữ (px):
        </label>
        <input
          type="number"
          value={fontSize || 16}
          onChange={(e) => handleFontSizeChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:outline-none"
          min={1}
        />
      </div>

      {/* Độ đậm chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ đậm chữ:
        </label>
        <select
          value={fontWeight || "normal"}
          onChange={(e) => handleFontWeightChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:outline-none"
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

      {/* Kiểu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Kiểu chữ:
        </label>
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={italic || false}
              onChange={(e) => updateData({ italic: e.target.checked })}
            />
            <span>Nghiêng</span>
          </label>
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={underline || false}
              onChange={(e) => updateData({ underline: e.target.checked })}
            />
            <span>Gạch chân</span>
          </label>
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={lineThrough || false}
              onChange={(e) => updateData({ lineThrough: e.target.checked })}
            />
            <span>Gạch ngang</span>
          </label>
        </div>
      </div>

      {/* Căn lề */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Căn lề văn bản:
        </label>
        <select
          value={textAlign || "left"}
          onChange={(e) =>
            updateData({
              textAlign: e.target.value as "left" | "center" | "right",
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:outline-none"
        >
          <option value="left">Trái</option>
          <option value="center">Giữa</option>
          <option value="right">Phải</option>
        </select>
      </div>

      {/* Lặp vô hạn */}
      <div className="flex items-center space-x-2 mt-2">
        <label className="text-sm font-medium text-gray-700">Lặp vô hạn:</label>
        <input
          type="checkbox"
          checked={loop || false}
          onChange={(e) => updateData({ loop: e.target.checked })}
        />
      </div>
    </div>
  );
};

export default TextRotatorEditor;
