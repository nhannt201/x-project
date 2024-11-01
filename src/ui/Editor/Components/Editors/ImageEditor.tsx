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
  // Trạng thái để quản lý xem chiều rộng và chiều cao có được thiết lập tự động hay không
  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    component.customWidth === "auto" || component.customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    component.customHeight === "auto" || component.customHeight === undefined,
  );

  // Hàm debounce để xử lý thay đổi thuộc tính sau khi người dùng nhập xong
  const debounceChange = useCallback(
    debounce((property: keyof ImageType, value: string | number | boolean) => {
      editComponent({ [property]: value });
    }, 200),
    [editComponent],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceChange.cancel();
    };
  }, [debounceChange]);

  // Thiết lập các giá trị mặc định nếu các thuộc tính chưa được thiết lập
  useEffect(() => {
    const defaultProps: Partial<ComponentType> = {};

    if (component.customWidth === undefined || component.customWidth === null) {
      defaultProps.customWidth = "auto";
      setIsWidthAuto(true);
    }
    if (
      component.customHeight === undefined ||
      component.customHeight === null
    ) {
      defaultProps.customHeight = "auto";
      setIsHeightAuto(true);
    }
    if (
      component.borderRadius === undefined ||
      component.borderRadius === null
    ) {
      defaultProps.borderRadius = 0;
    }
    if (
      component.borderThickness === undefined ||
      component.borderThickness === null
    ) {
      defaultProps.borderThickness = 0;
    }
    if (
      component.hoverBackgroundColor === undefined ||
      component.hoverBackgroundColor === null
    ) {
      defaultProps.hoverBackgroundColor =
        component.backgroundColor || "#000000";
    }
    if (component.priority === undefined || component.priority === null) {
      defaultProps.priority = false;
    }

    // Cập nhật các thuộc tính mặc định nếu cần
    if (Object.keys(defaultProps).length > 0) {
      editComponent(defaultProps);
    }
  }, [component, editComponent]);

  // Hàm xử lý thay đổi chiều rộng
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

  // Hàm xử lý thay đổi chiều cao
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

  // Hàm xử lý thay đổi thuộc tính priority
  const handlePriorityChange = (checked: boolean) => {
    editComponent({ priority: checked });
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
            const value = e.target.value || "";
            debounceChange("src", value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Nhập URL hình ảnh..."
        />
      </div>

      {/* Chỉnh sửa Object Fit */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Cách Hiển Thị (Object Fit):
        </label>
        <select
          name="objectFit"
          value={component.objectFit || "cover"}
          onChange={(e) => {
            debounceChange("objectFit", e.target.value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="fill">Lấp đầy (Fill)</option>
          <option value="contain">Chứa (Contain)</option>
          <option value="cover">Phủ kín (Cover)</option>
          <option value="none">Không (None)</option>
          <option value="scale-down">Thu nhỏ (Scale Down)</option>
        </select>
      </div>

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
              debounceChange("borderRadius", value);
            } else {
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              debounceChange("borderRadius", 0);
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
          placeholder="Nhập bo góc..."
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
                handleWidthChange(100); // Giá trị mặc định khi không tự động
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
            placeholder="Nhập chiều rộng (px)"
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
                handleHeightChange(100); // Giá trị mặc định khi không tự động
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
            placeholder="Nhập chiều cao (px)"
          />
        </div>
      </div>

      {/* Thêm thuộc tính Priority */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Ưu Tiên (Priority):
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="priority"
            checked={component.priority || false}
            onChange={(e) => {
              handlePriorityChange(e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="priority" className="text-sm text-gray-700">
            Đánh dấu hình ảnh này là ưu tiên
          </label>
        </div>
        {/* Ghi chú về thuộc tính Priority */}
        <p className="mt-1 text-xs text-gray-500">
          <strong>Ưu Tiên:</strong> Đánh dấu hình ảnh này là ưu tiên sẽ giúp
          hình ảnh quan trọng (ví dụ: hình ảnh ở đầu trang) tải nhanh hơn, cải
          thiện trải nghiệm người dùng.
        </p>
      </div>
    </div>
  );
};

export default ImageEditor;
