// src/components/ButtonEditor.tsx

import React, { useCallback, useEffect, useState } from "react";
import { ButtonType, FontWeight } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const ButtonEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    borderRadius,
    customWidth,
    customHeight,
    borderThickness,
    hoverBackgroundColor,
    backgroundColor,
    content,
    textColor,
    borderColor,
    fontSize,
    fontWeight,
  } = data as ButtonType;

  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    customWidth === "auto" || customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    customHeight === "auto" || customHeight === undefined,
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu và font
  const debounceUpdate = useCallback(
    debounce((property: keyof ButtonType, value: unknown) => {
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

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    const defaultValues: Partial<ButtonType> = {};

    if (borderRadius === undefined || borderRadius === null) {
      defaultValues.borderRadius = 0;
    }
    if (borderThickness === undefined || borderThickness === null) {
      defaultValues.borderThickness = 0;
    }
    if (customWidth === undefined || customWidth === null) {
      defaultValues.customWidth = "auto";
      setIsWidthAuto(true);
    }
    if (customHeight === undefined || customHeight === null) {
      defaultValues.customHeight = "auto";
      setIsHeightAuto(true);
    }
    if (hoverBackgroundColor === undefined || hoverBackgroundColor === null) {
      defaultValues.hoverBackgroundColor = backgroundColor || "#000000";
    }
    if (fontSize === undefined || fontSize === null) {
      defaultValues.fontSize = 16; // Giá trị mặc định cho fontSize là 16px
    }
    if (fontWeight === undefined || fontWeight === null) {
      defaultValues.fontWeight = "normal"; // Giá trị mặc định cho fontWeight là 'normal'
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [
    data,
    updateData,
    backgroundColor,
    borderRadius,
    borderThickness,
    customWidth,
    customHeight,
    hoverBackgroundColor,
    fontSize,
    fontWeight,
  ]);

  const handleWidthChange = (value: string | number) => {
    if (value === "auto") {
      updateData({ customWidth: "auto" });
      setIsWidthAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updateData({
        customWidth: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsWidthAuto(false);
    }
  };

  const handleHeightChange = (value: string | number) => {
    if (value === "auto") {
      updateData({ customHeight: "auto" });
      setIsHeightAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updateData({
        customHeight: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsHeightAuto(false);
    }
  };

  const handleFontSizeChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    updateData({
      fontSize: isNaN(numericValue) ? 16 : numericValue, // Giá trị mặc định là 16px
    });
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

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Nội Dung Nút */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Văn Bản Nút:
        </label>
        <input
          type="text"
          name="content"
          value={content || ""}
          onChange={(e) => {
            updateData({ content: e.target.value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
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
          value={backgroundColor || "#000000"}
          onChange={(e) => {
            debounceUpdate("backgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Màu Hover */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Hover:
        </label>
        <input
          type="color"
          name="hoverBackgroundColor"
          value={hoverBackgroundColor || backgroundColor || "#000000"}
          onChange={(e) => {
            debounceUpdate("hoverBackgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Màu Viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Viền:
        </label>
        <input
          type="color"
          name="borderColor"
          value={borderColor || "#000000"}
          onChange={(e) => {
            debounceUpdate("borderColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Độ dày đường viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ dày đường viền (px):
        </label>
        <input
          type="number"
          name="borderThickness"
          value={borderThickness || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              updateData({ borderThickness: value });
            } else {
              // Nếu người dùng xóa giá trị, đặt borderThickness về mặc định
              updateData({ borderThickness: 0 });
            }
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
          value={textColor || "#ffffff"}
          onChange={(e) => {
            debounceUpdate("textColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Bo Tròn */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Bo Góc (px):
        </label>
        <input
          type="number"
          name="borderRadius"
          value={borderRadius || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              updateData({ borderRadius: value });
            } else {
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              updateData({ borderRadius: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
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
          value={fontSize || 16}
          onChange={(e) => {
            handleFontSizeChange(e.target.value);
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
          value={fontWeight || "normal"}
          onChange={(e) => {
            handleFontWeightChange(e.target.value);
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

      {/* Chỉnh sửa Chiều Rộng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Rộng:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="widthAuto"
            checked={isWidthAuto}
            onChange={(e) => {
              if (e.target.checked) {
                handleWidthChange("auto");
              } else {
                handleWidthChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
              }
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="widthAuto" className="text-sm text-gray-700">
            Tự động
          </label>
          <input
            type="number"
            name="customWidth"
            value={
              isWidthAuto
                ? ""
                : typeof customWidth === "number"
                  ? customWidth
                  : 100
            }
            onChange={(e) => {
              handleWidthChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isWidthAuto}
            min={1}
          />
        </div>
      </div>

      {/* Chỉnh sửa Chiều Cao */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Cao:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="heightAuto"
            checked={isHeightAuto}
            onChange={(e) => {
              if (e.target.checked) {
                handleHeightChange("auto");
              } else {
                handleHeightChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
              }
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="heightAuto" className="text-sm text-gray-700">
            Tự động
          </label>
          <input
            type="number"
            name="customHeight"
            value={
              isHeightAuto
                ? ""
                : typeof customHeight === "number"
                  ? customHeight
                  : 100
            }
            onChange={(e) => {
              handleHeightChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isHeightAuto}
            min={1}
          />
        </div>
      </div>
    </div>
  );
};

export default ButtonEditor;
