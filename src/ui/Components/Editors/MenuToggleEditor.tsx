// src/components/MenuToggleEditor.tsx

import React, { useCallback, useEffect } from "react";
import debounce from "lodash/debounce";
import { MenuToggleType, AvailableIcons } from "@/types/layout";
import { EditorComponentProps } from "@/types/editor";

const MenuToggleEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    icon,
    iconSize,
    padding,
    borderRadius,
    backgroundColor = "#ffffff",
    hoverBackgroundColor = "#ffffff",
    borderColor = "#ffffff",
    borderThickness,
    hoverBorderColor = "#ffffff",
  } = data as MenuToggleType;

  // Debounce cho việc cập nhật dữ liệu
  const debounceUpdate = useCallback(
    debounce((property: keyof MenuToggleType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Danh sách các icon có sẵn
  const iconOptions: AvailableIcons[] = [
    "FaBars",
    "FaTimes",
    "FaHome",
    "FaUser",
    "FaCog",
  ];

  return (
    <div className="space-y-4">
      {/* Chọn Icon */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chọn Icon:
        </label>
        <select
          name="icon"
          value={icon}
          onChange={(e) => {
            debounceUpdate("icon", e.target.value as AvailableIcons);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          {iconOptions.map((iconOption) => (
            <option key={iconOption} value={iconOption}>
              {iconOption}
            </option>
          ))}
        </select>
      </div>

      {/* Kích Thước Icon */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích Thước Icon (px):
        </label>
        <input
          type="number"
          name="iconSize"
          value={iconSize || 24}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            debounceUpdate("iconSize", isNaN(value) ? 24 : value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Padding */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Padding (px):
        </label>
        <input
          type="number"
          name="padding"
          value={padding || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            debounceUpdate("padding", isNaN(value) ? 0 : value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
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
          value={backgroundColor || "#000000"}
          onChange={(e) => {
            debounceUpdate("backgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu Hover */}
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

      {/* Màu Viền */}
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

      {/* Độ Dày Viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Dày Viền (px):
        </label>
        <input
          type="number"
          name="borderThickness"
          value={borderThickness || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            debounceUpdate("borderThickness", isNaN(value) ? 0 : value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Màu Viền Hover (Tuỳ chọn) */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Viền Hover:
        </label>
        <input
          type="color"
          name="hoverBorderColor"
          value={hoverBorderColor || borderColor || "#000000"}
          onChange={(e) => {
            debounceUpdate("hoverBorderColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Bo Góc */}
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
            debounceUpdate("borderRadius", isNaN(value) ? 0 : value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>
    </div>
  );
};

export default MenuToggleEditor;
