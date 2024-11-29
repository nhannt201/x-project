// src/components/ShapeHoverEffectEditor.tsx

import React, { useCallback, useEffect } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { ShapeHoverEffectType } from "@/types/layout";

const ShapeHoverEffectEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    shape,
    backgroundColor,
    hoverBackgroundColor,
    effectDirection,
    width,
    height,
  } = data as ShapeHoverEffectType;

  // Function to update partial data
  const updatePartialData = (partialData: Partial<ShapeHoverEffectType>) => {
    updateData({
      ...data,
      ...partialData,
    });
  };

  // Debounced update for color changes
  const debounceUpdate = useCallback(
    debounce((property: keyof ShapeHoverEffectType, value: unknown) => {
      updatePartialData({ [property]: value });
    }, 200),
    [updatePartialData],
  );

  // Set default values if undefined
  useEffect(() => {
    const defaultValues: Partial<ShapeHoverEffectType> = {};

    if (shape === undefined) {
      defaultValues.shape = "square";
    }
    if (backgroundColor === undefined) {
      defaultValues.backgroundColor = "#000000";
    }
    if (hoverBackgroundColor === undefined) {
      defaultValues.hoverBackgroundColor = "#FFFFFF";
    }
    if (effectDirection === undefined) {
      defaultValues.effectDirection = "horizontal";
    }
    if (width === undefined) {
      defaultValues.width = "auto";
    }
    if (height === undefined) {
      defaultValues.height = "auto";
    }

    if (Object.keys(defaultValues).length > 0) {
      updatePartialData(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      {/* Shape selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Loại Hình Dạng:
        </label>
        <select
          name="shape"
          value={shape || "square"}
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

      {/* Background Color */}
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

      {/* Hover Background Color */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Hover:
        </label>
        <input
          type="color"
          name="hoverBackgroundColor"
          value={hoverBackgroundColor || "#FFFFFF"}
          onChange={(e) => {
            debounceUpdate("hoverBackgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Effect Direction */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hướng Hiệu Ứng:
        </label>
        <select
          name="effectDirection"
          value={effectDirection || "horizontal"}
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
    </div>
  );
};

export default ShapeHoverEffectEditor;
