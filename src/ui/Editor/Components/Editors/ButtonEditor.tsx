// src/components/editors/ButtonEditor.tsx

import React, { useCallback, useEffect, useState } from "react";
import { ButtonType, ComponentType } from "@/types/layout";
import debounce from "lodash/debounce";

type ButtonEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

// Hàm debounceColor chung bên trong component
const ButtonEditor: React.FC<ButtonEditorProps> = ({
  component,
  editComponent,
}) => {
  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    component.customWidth === "auto" || component.customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    component.customHeight === "auto" || component.customHeight === undefined,
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu
  const debounceColor = useCallback(
    debounce((property: keyof ButtonType, value: string) => {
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
    if (
      component.borderRadius === undefined ||
      component.borderRadius === null
    ) {
      editComponent({ borderRadius: 0 }); // Giá trị mặc định cho borderRadius là 0
    }
    if (
      component.borderThickness === undefined ||
      component.borderThickness === null
    ) {
      editComponent({ borderThickness: 0 }); // Giá trị mặc định cho borderThickness là 0
    }
    if (component.customWidth === undefined || component.customWidth === null) {
      editComponent({ customWidth: "auto" }); // Giá trị mặc định cho customWidth là 'auto'
      setIsWidthAuto(true);
    }
    if (
      component.customHeight === undefined ||
      component.customHeight === null
    ) {
      editComponent({ customHeight: "auto" }); // Giá trị mặc định cho customHeight là 'auto'
      setIsHeightAuto(true);
    }
    if (
      component.hoverBackgroundColor === undefined ||
      component.hoverBackgroundColor === null
    ) {
      editComponent({
        hoverBackgroundColor: component.backgroundColor || "#000000",
      }); // Giá trị mặc định cho hoverBackgroundColor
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
      {/* Chỉnh sửa Nội Dung Nút */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Văn Bản Nút:
        </label>
        <input
          type="text"
          name="content"
          value={component.content || ""}
          onChange={(e) => {
            editComponent({ content: e.target.value });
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
          value={component.backgroundColor || "#000000"}
          onChange={(e) => {
            debounceColor("backgroundColor", e.target.value);
            // Cập nhật hoverBackgroundColor để mặc định bằng backgroundColor nếu không được chỉnh sửa
            editComponent({ hoverBackgroundColor: e.target.value });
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
          value={
            component.hoverBackgroundColor ||
            component.backgroundColor ||
            "#000000"
          }
          onChange={(e) => {
            debounceColor("hoverBackgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Viền:
        </label>
        <input
          type="color"
          name="borderColor"
          value={component.borderColor || "#000000"}
          onChange={(e) => {
            debounceColor("borderColor", e.target.value);
            editComponent({ borderColor: e.target.value });
          }}
          className="mt-1 block w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ dày đường viền (px):
        </label>
        <input
          type="number"
          name="borderThickness"
          value={component.borderThickness || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              editComponent({ borderThickness: value });
            } else {
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              editComponent({ borderThickness: 0 });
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
          value={component.textColor || "#ffffff"}
          onChange={(e) => {
            debounceColor("textColor", e.target.value);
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

export default ButtonEditor;
