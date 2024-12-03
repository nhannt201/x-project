// src/components/ShapeHoverEffectEditor.tsx

import React, { useCallback, useEffect } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import {
  ShapeHoverEffectType,
  FontWeightType,
  TextCaseType,
} from "@/types/layout";

const ShapeHoverEffectEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    shape = "square",
    backgroundColor = "#000000",
    hoverBackgroundColor = "#FFFFFF",
    effectDirection = "horizontal",
    width = "auto",
    height = "auto",
    content = "",
    fontSize = 16,
    fontWeight = "normal",
    letterSpacing = 0,
    textColor = "#000000",
    textAlignment = "center",
    textCase = "none",
  } = data as ShapeHoverEffectType;

  // Hàm cập nhật dữ liệu một phần
  const updatePartialData = (partialData: Partial<ShapeHoverEffectType>) => {
    updateData({
      ...data,
      ...partialData,
    });
  };

  // Sử dụng debounce cho việc cập nhật màu sắc
  const debounceUpdate = useCallback(
    debounce((property: keyof ShapeHoverEffectType, value: unknown) => {
      updatePartialData({ [property]: value });
    }, 200),
    [updatePartialData],
  );

  // Thiết lập giá trị mặc định nếu undefined hoặc null
  useEffect(() => {
    const defaultValues: Partial<ShapeHoverEffectType> = {};

    if (textCase == null) {
      defaultValues.textCase = "none";
    }

    if (shape == null) {
      defaultValues.shape = "square";
    }
    if (backgroundColor == null) {
      defaultValues.backgroundColor = "#000000";
    }
    if (hoverBackgroundColor == null) {
      defaultValues.hoverBackgroundColor = "#FFFFFF";
    }
    if (effectDirection == null) {
      defaultValues.effectDirection = "horizontal";
    }
    if (width == null) {
      defaultValues.width = "auto";
    }
    if (height == null) {
      defaultValues.height = "auto";
    }
    if (content == null) {
      defaultValues.content = "";
    }
    if (fontSize == null) {
      defaultValues.fontSize = 16;
    }
    if (fontWeight == null) {
      defaultValues.fontWeight = "normal";
    }
    if (letterSpacing == null) {
      defaultValues.letterSpacing = 0;
    }
    if (textColor == null) {
      defaultValues.textColor = "#000000";
    }
    if (textAlignment == null) {
      defaultValues.textAlignment = "center";
    }

    if (Object.keys(defaultValues).length > 0) {
      updatePartialData(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      {/* Chọn loại hình dạng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Loại Hình Dạng:
        </label>
        <select
          name="shape"
          value={shape}
          onChange={(e) => {
            updatePartialData({
              shape: e.target.value as ShapeHoverEffectType["shape"],
            });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="square">Vuông</option>
          <option value="rectangle">Chữ Nhật</option>
          <option value="circle">Tròn</option>
        </select>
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

      {/* Chỉnh sửa Màu Hover */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Hover:
        </label>
        <input
          type="color"
          name="hoverBackgroundColor"
          value={hoverBackgroundColor}
          onChange={(e) => {
            debounceUpdate("hoverBackgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chọn hướng hiệu ứng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hướng Hiệu Ứng:
        </label>
        <select
          name="effectDirection"
          value={effectDirection}
          onChange={(e) => {
            updatePartialData({
              effectDirection: e.target
                .value as ShapeHoverEffectType["effectDirection"],
            });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="horizontal">Chiều Ngang</option>
          <option value="vertical">Chiều Dọc</option>
        </select>
      </div>

      {/* Chỉnh sửa Chiều Rộng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Rộng (px):
        </label>
        <input
          type="number"
          name="width"
          value={width === "auto" ? "" : width}
          onChange={(e) => {
            const value =
              e.target.value === "" ? "auto" : parseInt(e.target.value);
            updatePartialData({ width: value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Chiều Cao */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Cao (px):
        </label>
        <input
          type="number"
          name="height"
          value={height === "auto" ? "" : height}
          onChange={(e) => {
            const value =
              e.target.value === "" ? "auto" : parseInt(e.target.value);
            updatePartialData({ height: value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Nội dung văn bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nội Dung:
        </label>
        <textarea
          name="content"
          value={content}
          onChange={(e) => updatePartialData({ content: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 resize-y"
          rows={3}
          placeholder="Nhập nội dung hiển thị bên trong hình..."
        />
      </div>

      {/* Kích thước font */}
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
            if (!isNaN(value)) {
              updatePartialData({ fontSize: value });
            } else {
              updatePartialData({ fontSize: 16 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Độ đậm */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Đậm:
        </label>
        <select
          name="fontWeight"
          value={fontWeight}
          onChange={(e) =>
            updatePartialData({ fontWeight: e.target.value as FontWeightType })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="light">Nhẹ</option>
          <option value="normal">Bình Thường</option>
          <option value="medium">Trung Bình</option>
          <option value="semibold">Bán Đậm</option>
          <option value="bold">Đậm</option>
          <option value="extrabold">Rất Đậm</option>
          <option value="black">Cực Đậm</option>
        </select>
      </div>

      {/* Khoảng cách chữ cái */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng Cách Chữ Cái (px):
        </label>
        <input
          type="number"
          name="letterSpacing"
          value={letterSpacing}
          onChange={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
              updatePartialData({ letterSpacing: value });
            } else {
              updatePartialData({ letterSpacing: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Màu chữ */}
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

      {/* Căn chỉnh văn bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Căn Chỉnh Văn Bản:
        </label>
        <select
          name="textAlignment"
          value={textAlignment}
          onChange={(e) =>
            updatePartialData({
              textAlignment: e.target
                .value as ShapeHoverEffectType["textAlignment"],
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="left">Trái</option>
          <option value="center">Giữa</option>
          <option value="right">Phải</option>
        </select>
      </div>

      {/* Chọn kiểu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu Chữ:
        </label>
        <select
          name="textCase"
          value={textCase}
          onChange={(e) =>
            updatePartialData({ textCase: e.target.value as TextCaseType })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="none">Không</option>
          <option value="uppercase">Viết Hoa Tất Cả</option>
          <option value="lowercase">Viết Thường Tất Cả</option>
        </select>
      </div>
    </div>
  );
};

export default ShapeHoverEffectEditor;
