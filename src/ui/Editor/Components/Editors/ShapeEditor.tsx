// src/components/editors/ShapeEditor.tsx

import React, { useState, useEffect, useCallback } from "react";
import { ComponentType } from "@/types/layout";
import debounce from "lodash/debounce";

type ShapeEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const ShapeEditor: React.FC<ShapeEditorProps> = ({
  component,
  editComponent,
}) => {
  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    component.customWidth === "auto" || component.customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    component.customHeight === "auto" || component.customHeight === undefined,
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu nền với độ trễ 200ms
  const debouncedEditBackgroundColor = useCallback(
    debounce((newColor: string) => {
      editComponent({ backgroundColor: newColor });
    }, 200),
    [editComponent],
  );

  // Hàm xử lý thay đổi chiều rộng
  const handleWidthChange = (value: string | number) => {
    if (value === "auto") {
      editComponent({ customWidth: "auto" });
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      editComponent({ customWidth: isNaN(numericValue) ? 100 : numericValue });
    }
  };

  // Hàm xử lý thay đổi chiều cao
  const handleHeightChange = (value: string | number) => {
    if (value === "auto") {
      editComponent({ customHeight: "auto" });
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      editComponent({ customHeight: isNaN(numericValue) ? 100 : numericValue });
    }
  };

  return (
    <div className="space-y-4">
      {/* Chọn kiểu Hình Dạng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu Hình Dạng:
        </label>
        <select
          name="shapeType"
          value={component.shapeType || "rectangle"}
          onChange={(e) => {
            editComponent({ shapeType: e.target.value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="rectangle">Hình chữ nhật</option>
          <option value="circle">Hình tròn</option>
          <option value="square">Hình vuông</option>
          {/* Thêm các loại hình dạng khác nếu cần */}
        </select>
      </div>

      {/* Màu nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={component.backgroundColor || "#ffffff"}
          onChange={(e) => {
            debouncedEditBackgroundColor(e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Nếu không phải hình tròn, hiển thị Border Radius */}
      {component.shapeType !== "circle" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Bo Góc (px):
          </label>
          <input
            type="number"
            name="borderRadius"
            value={component.borderRadius || 0}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 0;
              editComponent({ borderRadius: value });
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            min={0}
          />
        </div>
      )}

      {/* Chiều Rộng */}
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
                setIsWidthAuto(true);
              } else {
                handleWidthChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
                setIsWidthAuto(false);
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
            value={isWidthAuto ? "" : component.customWidth || 100}
            onChange={(e) => {
              handleWidthChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isWidthAuto}
            min={1}
          />
        </div>
      </div>

      {/* Chiều Cao */}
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
                setIsHeightAuto(true);
              } else {
                handleHeightChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
                setIsHeightAuto(false);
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
            value={isHeightAuto ? "" : component.customHeight || 100}
            onChange={(e) => {
              handleHeightChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isHeightAuto}
            min={1}
          />
        </div>
      </div>

      {/*/!* Màu Viền (nếu cần) *!/*/}
      {/*{component.shapeType !== 'circle' && (*/}
      {/*    <div>*/}
      {/*        <label className="block text-sm font-medium text-gray-700">Màu Viền:</label>*/}
      {/*        <input*/}
      {/*            type="color"*/}
      {/*            name="borderColor"*/}
      {/*            value={component.borderColor || '#000000'}*/}
      {/*            onChange={(e) => {*/}
      {/*                debouncedEditBorderColor(e.target.value);*/}
      {/*            }}*/}
      {/*            className="mt-1 block w-full"*/}
      {/*        />*/}
      {/*    </div>*/}
      {/*)}*/}
    </div>
  );
};
export default ShapeEditor;
