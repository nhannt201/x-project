// src/components/editors/ImageEditor.tsx

import React, { useCallback, useEffect, useState } from "react";
import { ComponentType, ImageType } from "@/types/layout";
import debounce from "lodash/debounce";

type ImageEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const ImageEditor: React.FC<ImageEditorProps> = ({
  component,
  editComponent,
}) => {
  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    component.customWidth === "auto" || component.customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    component.customHeight === "auto" || component.customHeight === undefined,
  );

  // Tạo một hàm debounce chung cho việc chỉnh sửa màu nền và hover
  const debounceColor = useCallback(
    debounce((property: keyof ImageType, value: string) => {
      editComponent({ [property]: value });
    }, 200),
    [editComponent],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceColor.cancel();
    };
  }, [debounceColor]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    if (component.customWidth === undefined || component.customWidth === null) {
      editComponent({ customWidth: "auto" });
      setIsWidthAuto(true);
    }
    if (
      component.customHeight === undefined ||
      component.customHeight === null
    ) {
      editComponent({ customHeight: "auto" });
      setIsHeightAuto(true);
    }
    if (
      component.borderRadius === undefined ||
      component.borderRadius === null
    ) {
      editComponent({ borderRadius: 0 });
    }
    if (
      component.borderThickness === undefined ||
      component.borderThickness === null
    ) {
      editComponent({ borderThickness: 0 });
    }
    if (
      component.hoverBackgroundColor === undefined ||
      component.hoverBackgroundColor === null
    ) {
      editComponent({
        hoverBackgroundColor: component.backgroundColor || "#000000",
      });
    }
  }, [component, editComponent]);

  const handleWidthChange = (value: string | number) => {
    if (value === "auto") {
      editComponent({ customWidth: "auto" });
      setIsWidthAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      editComponent({
        customWidth: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsWidthAuto(false);
    }
  };

  const handleHeightChange = (value: string | number) => {
    if (value === "auto") {
      editComponent({ customHeight: "auto" });
      setIsHeightAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      editComponent({
        customHeight: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsHeightAuto(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa URL Hình Ảnh */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          URL Hình Ảnh:
        </label>
        <input
          type="text"
          name="src"
          value={component.src || ""}
          onChange={(e) => {
            const value = e.target.value || null; // Set to null if the input is empty
            debounceColor("src", value ?? "");
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Chỉnh sửa Object Fit */}
      <select
        name="objectFit"
        value={component.objectFit || "cover"}
        onChange={(e) => {
          editComponent({
            objectFit: e.target.value as ImageType["objectFit"],
          });
        }}
        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
      >
        <option value="fill">Lấp đầy (Fill)</option>
        <option value="contain">Chứa (Contain)</option>
        <option value="cover">Phủ kín (Cover)</option>
        <option value="none">Không (None)</option>
        <option value="scale-down">Thu nhỏ (Scale Down)</option>
      </select>

      {/* Chỉnh sửa Bo Tròn */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Bo Góc (px):
        </label>
        <input
          type="number"
          name="borderRadius"
          value={component.borderRadius || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              editComponent({ borderRadius: value });
            } else {
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              editComponent({ borderRadius: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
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
                handleWidthChange(100);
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
                : typeof component.customWidth === "number"
                  ? component.customWidth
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
                handleHeightChange(100);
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
                : typeof component.customHeight === "number"
                  ? component.customHeight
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

export default ImageEditor;
