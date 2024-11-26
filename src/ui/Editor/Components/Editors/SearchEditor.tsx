// src/components/SearchEditor.tsx

import React, { useCallback, useEffect } from "react";
import { SearchType } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import Select, { StylesConfig } from "react-select";
import { shadowOptions } from "@/utils/constant";

const SearchEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    borderRadius,
    borderThickness,
    borderColor,
    backgroundColor,
    shadow,
    placeholder,
    fontSize,
    dropdownBackgroundColor,
    dropdownTextColor,
    openInNewTab,
  } = data as SearchType;

  // Tạo một hàm debounce cho việc chỉnh sửa màu sắc và font
  const debounceUpdate = useCallback(
    debounce((property: keyof SearchType, value: unknown) => {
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

  // Tùy chỉnh giao diện cho react-select
  const selectStyles: StylesConfig<
    {
      label: string;
      value: string;
    },
    false
  > = {
    control: (provided) => ({
      ...provided,
      borderColor: "#ccc",
      boxShadow: "none",
      "&:hover": {
        borderColor: "#888",
      },
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999, // Đảm bảo menu dropdown luôn trên cùng
    }),
  };

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Placeholder */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Placeholder:
        </label>
        <input
          type="text"
          name="placeholder"
          value={placeholder || ""}
          onChange={(e) => updateData({ placeholder: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Nhập placeholder..."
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
          value={backgroundColor || "#ffffff"}
          onChange={(e) => debounceUpdate("backgroundColor", e.target.value)}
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
          value={borderColor || "#cccccc"}
          onChange={(e) => debounceUpdate("borderColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Độ Dày Viền */}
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
            if (!isNaN(value)) {
              updateData({ borderThickness: value });
            } else {
              updateData({ borderThickness: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Bo Góc */}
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
              updateData({ borderRadius: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Đổ Bóng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Đổ Bóng:
        </label>
        <Select
          styles={selectStyles}
          options={shadowOptions}
          value={
            shadowOptions.find((option) => option.value === shadow) || null
          }
          onChange={(selected) => {
            if (selected) {
              updateData({ shadow: selected.value as string });
            }
          }}
          isClearable
          placeholder="Chọn đổ bóng..."
          className="mt-1 block w-full"
          components={{
            ClearIndicator: () => null,
          }}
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
          value={fontSize || 14}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ fontSize: isNaN(value) ? 14 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Chỉnh sửa Màu Nền Dropdown */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền Dropdown:
        </label>
        <input
          type="color"
          name="dropdownBackgroundColor"
          value={dropdownBackgroundColor || "#ffffff"}
          onChange={(e) =>
            debounceUpdate("dropdownBackgroundColor", e.target.value)
          }
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Màu Chữ Dropdown */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Chữ Dropdown:
        </label>
        <input
          type="color"
          name="dropdownTextColor"
          value={dropdownTextColor || "#000000"}
          onChange={(e) => debounceUpdate("dropdownTextColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="openInNewTab"
          checked={openInNewTab || false}
          onChange={(e) => updateData({ openInNewTab: e.target.checked })}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
        />
        <label
          htmlFor="openInNewTab"
          className="ml-2 block text-sm text-gray-700"
        >
          Mở trang trong tab mới
        </label>
      </div>
    </div>
  );
};

export default SearchEditor;
