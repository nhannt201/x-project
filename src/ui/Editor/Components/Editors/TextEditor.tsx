// src/components/editors/TextEditor.tsx

import React, { useCallback, useEffect } from "react";
import { ComponentType } from "@/types/layout";
import debounce from "lodash/debounce";

type ToggleableFormattingStyle =
  | "bold"
  | "italic"
  | "underline"
  | "line-through";

type TextEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const TextEditor: React.FC<TextEditorProps> = ({
  component,
  editComponent,
}) => {
  // Tạo một hàm debounce cho việc chỉnh sửa màu chữ với độ trễ 200ms
  const debouncedEditTextColor = useCallback(
    debounce((newColor: string) => {
      editComponent({ textColor: newColor });
    }, 200),
    [editComponent],
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu nền với độ trễ 200ms
  const debouncedEditBackgroundColor = useCallback(
    debounce((newColor: string) => {
      editComponent({ backgroundColor: newColor });
    }, 200),
    [editComponent],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debouncedEditTextColor.cancel();
      debouncedEditBackgroundColor.cancel();
    };
  }, [debouncedEditTextColor, debouncedEditBackgroundColor]);

  // Đảm bảo textType và fontSize mặc định
  useEffect(() => {
    if (!component.textType) {
      editComponent({ textType: "paragraph" });
    }
    if (
      component.textType === "paragraph" &&
      (component.fontSize === undefined || component.fontSize === null)
    ) {
      editComponent({ fontSize: 16 });
    }
    if (
      component.textType === "heading" &&
      (component.fontSize === undefined || component.fontSize === null)
    ) {
      editComponent({ fontSize: 24 });
    }
  }, [component.textType, component.fontSize, editComponent]);

  const toggleStyle = (style: ToggleableFormattingStyle) => {
    const currentStyles = component.textStyles || [];
    if (currentStyles.includes(style)) {
      editComponent({ textStyles: currentStyles.filter((s) => s !== style) });
    } else {
      editComponent({ textStyles: [...currentStyles, style] });
    }
  };

  return (
    <div className="space-y-4">
      {/* Chọn kiểu Văn Bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu Văn Bản:
        </label>
        <select
          name="textType"
          value={component.textType || "paragraph"}
          onChange={(e) => {
            editComponent({
              textType: e.target.value as "paragraph" | "heading",
            });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="paragraph">Đoạn văn</option>
          <option value="heading">Tiêu đề</option>
        </select>
      </div>

      {/* Nội dung */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nội Dung:
        </label>
        {component.textType === "paragraph" ? (
          <textarea
            name="content"
            value={component.content || ""}
            onChange={(e) => {
              editComponent({ content: e.target.value });
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 resize-y"
            rows={5}
          />
        ) : (
          <input
            type="text"
            name="content"
            value={component.content || ""}
            onChange={(e) => {
              editComponent({ content: e.target.value });
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        )}
      </div>

      {/* Nếu là Heading, chọn Cấp Độ Heading */}
      {component.textType === "heading" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Cấp Độ Tiêu Đề:
          </label>
          <select
            name="headingLevel"
            value={component.headingLevel || "h1"}
            onChange={(e) => {
              editComponent({
                headingLevel: e.target.value as
                  | "h1"
                  | "h2"
                  | "h3"
                  | "h4"
                  | "h5"
                  | "h6",
              });
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="h1">H1</option>
            <option value="h2">H2</option>
            <option value="h3">H3</option>
            <option value="h4">H4</option>
            <option value="h5">H5</option>
            <option value="h6">H6</option>
          </select>
        </div>
      )}

      {/* Kích thước font (chỉ cho Đoạn văn) */}
      {component.textType === "paragraph" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Kích Thước Font (px):
          </label>
          <input
            type="number"
            name="fontSize"
            value={component.fontSize || 16}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              if (!isNaN(value)) {
                editComponent({ fontSize: value });
              } else {
                // Nếu người dùng xóa giá trị, đặt fontSize về mặc định
                editComponent({ fontSize: 16 });
              }
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            min={1}
          />
        </div>
      )}

      {/* Kiểu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu Chữ:
        </label>
        <div className="mt-2 flex space-x-2">
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${component.textStyles?.includes("bold") ? "bg-indigo-500 text-white" : "bg-white text-gray-700"}`}
            onClick={() => toggleStyle("bold")}
          >
            Đậm
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${component.textStyles?.includes("italic") ? "bg-indigo-500 text-white" : "bg-white text-gray-700"}`}
            onClick={() => toggleStyle("italic")}
          >
            Nghiêng
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${component.textStyles?.includes("underline") ? "bg-indigo-500 text-white" : "bg-white text-gray-700"}`}
            onClick={() => toggleStyle("underline")}
          >
            Gạch Dưới
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${component.textStyles?.includes("line-through") ? "bg-indigo-500 text-white" : "bg-white text-gray-700"}`}
            onClick={() => toggleStyle("line-through")}
          >
            Gạch Ngang
          </button>
        </div>
      </div>

      {/* Màu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Chữ:
        </label>
        <input
          type="color"
          name="textColor"
          value={component.textColor || "#000000"}
          onChange={(e) => {
            debouncedEditTextColor(e.target.value);
          }}
          className="mt-1 block w-full"
        />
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
    </div>
  );
};

export default TextEditor;
