// components/TextEditor.tsx
import React, { useCallback, useEffect, useState } from "react";
import { TextType, ToggleableFormattingStyle } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const TextEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    textType,
    fontSize,
    textStyles,
    content,
    headingLevel,
    textColor,
    backgroundColor,
    textAlignment,
    paragraphSpacing,
    fontWeight,
    textCase,
    lineHeight,
    letterSpacing,
  } = data as TextType;

  const debouncedEditColor = useCallback(
    debounce((key: string, newColor: string) => {
      updateData({ [key]: newColor });
    }, 200),
    [updateData],
  );

  const [isTransparent, setIsTransparent] = useState(
    backgroundColor === "transparent",
  );
  const [previousBackgroundColor, setPreviousBackgroundColor] = useState(
    backgroundColor || "#ffffff",
  );

  useEffect(() => {
    return () => {
      debouncedEditColor.cancel();
    };
  }, [debouncedEditColor]);

  // Đảm bảo textType và fontSize mặc định
  useEffect(() => {
    if (!textType) {
      updateData({ textType: "paragraph" });
    }
    if (
      textType === "paragraph" &&
      (fontSize === undefined || fontSize === null)
    ) {
      updateData({ fontSize: 16 });
    }
    if (
      textType === "heading" &&
      (fontSize === undefined || fontSize === null)
    ) {
      updateData({ fontSize: 24 });
    }
  }, [textType, fontSize, updateData]);

  const toggleStyle = (style: ToggleableFormattingStyle) => {
    const currentStyles = textStyles || [];
    if (currentStyles.includes(style)) {
      updateData({ textStyles: currentStyles.filter((s) => s !== style) });
    } else {
      updateData({ textStyles: [...currentStyles, style] });
    }
  };

  const handleContentChange = (
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>,
  ) => {
    updateData({ content: e.target.value });
  };

  const handleFontWeightChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateData({ fontWeight: e.target.value as TextType["fontWeight"] });
  };

  const handleTextCaseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateData({ textCase: e.target.value as TextType["textCase"] });
  };

  const handleLineHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      updateData({ lineHeight: value });
    } else {
      // Nếu người dùng nhập giá trị không hợp lệ, đặt lại lineHeight về mặc định
      updateData({ lineHeight: undefined });
    }
  };

  const handleLetterSpacingChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      updateData({ letterSpacing: value });
    } else {
      // Nếu người dùng nhập giá trị không hợp lệ, đặt lại letterSpacing về mặc định
      updateData({ letterSpacing: undefined });
    }
  };

  const handleTransparentToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsTransparent(checked);
    if (checked) {
      // Lưu lại màu nền hiện tại trước khi đặt thành trong suốt
      setPreviousBackgroundColor(backgroundColor || "#ffffff");
      updateData({ backgroundColor: "transparent" });
    } else {
      // Khôi phục màu nền trước đó hoặc mặc định
      updateData({ backgroundColor: previousBackgroundColor });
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
          value={textType || "paragraph"}
          onChange={(e) => {
            updateData({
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
        {textType === "paragraph" ? (
          <textarea
            name="content"
            value={content || ""}
            onChange={handleContentChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 resize-y"
            rows={5}
            placeholder="Nhập nội dung, sử dụng Enter hai lần để xuống đoạn..."
          />
        ) : (
          <input
            type="text"
            name="content"
            value={content || ""}
            onChange={handleContentChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Nhập nội dung tiêu đề..."
          />
        )}
      </div>

      {/* Nếu là Heading, chọn Cấp Độ Heading */}
      {textType === "heading" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Cấp Độ Tiêu Đề:
          </label>
          <select
            name="headingLevel"
            value={headingLevel || "h1"}
            onChange={(e) => {
              updateData({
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
      {textType === "paragraph" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Kích Thước Font (px):
          </label>
          <input
            type="number"
            name="fontSize"
            value={fontSize || 16}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              if (!isNaN(value)) {
                updateData({ fontSize: value });
              } else {
                // Nếu người dùng xóa giá trị, đặt fontSize về mặc định
                updateData({ fontSize: 16 });
              }
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            min={1}
          />
        </div>
      )}

      {/* Độ Đậm Nhạt */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Đậm Nhạt:
        </label>
        <select
          name="fontWeight"
          value={fontWeight || "normal"}
          onChange={handleFontWeightChange}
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

      {/* Kiểu chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu Chữ:
        </label>
        <div className="mt-2 flex space-x-2">
          {/* Đã loại bỏ nút "Đậm" */}
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textStyles?.includes("italic")
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => toggleStyle("italic")}
          >
            Nghiêng
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textStyles?.includes("underline")
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => toggleStyle("underline")}
          >
            Gạch Dưới
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textStyles?.includes("lineThrough")
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => toggleStyle("lineThrough")}
          >
            Gạch Ngang
          </button>
        </div>
      </div>

      {/* Căn lề Văn Bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Căn Lề Văn Bản:
        </label>
        <div className="mt-2 flex space-x-2">
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textAlignment === "left"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ textAlignment: "left" })}
          >
            Trái
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textAlignment === "center"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ textAlignment: "center" })}
          >
            Giữa
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textAlignment === "right"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ textAlignment: "right" })}
          >
            Phải
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              textAlignment === "justify"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ textAlignment: "justify" })}
          >
            Căn Đều
          </button>
        </div>
      </div>

      {/* Khoảng Cách Đoạn Văn */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng Cách Đoạn Văn:
        </label>
        <div className="mt-2 flex space-x-2">
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              paragraphSpacing === "none"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ paragraphSpacing: "none" })}
          >
            Không
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              paragraphSpacing === "small"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ paragraphSpacing: "small" })}
          >
            Nhỏ
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              paragraphSpacing === "medium"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ paragraphSpacing: "medium" })}
          >
            Trung Bình
          </button>
          <button
            type="button"
            className={`px-4 py-2 border rounded-md focus:outline-none ${
              paragraphSpacing === "large"
                ? "bg-indigo-500 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => updateData({ paragraphSpacing: "large" })}
          >
            Lớn
          </button>
        </div>
      </div>

      {/* Chức Năng Viết Hoa/Viết Thường */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chữ Viết Hoa/Viết Thường:
        </label>
        <select
          name="textCase"
          value={textCase || "none"}
          onChange={handleTextCaseChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="none">Không</option>
          <option value="uppercase">Viết Hoa Tất Cả</option>
          <option value="lowercase">Viết Thường Tất Cả</option>
        </select>
      </div>

      {/* Khoảng Cách Dòng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng Cách Dòng (px):
        </label>
        <input
          type="number"
          name="lineHeight"
          value={lineHeight || 0}
          onChange={handleLineHeightChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
          placeholder="Nhập khoảng cách dòng (px)"
        />
      </div>

      {/* Khoảng Cách Chữ Cái */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng Cách Chữ Cái (px):
        </label>
        <input
          type="number"
          name="letterSpacing"
          value={letterSpacing || 0}
          onChange={handleLetterSpacingChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
          placeholder="Nhập khoảng cách chữ cái (px)"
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
          value={textColor || "#000000"}
          onChange={(e) => {
            debouncedEditColor("textColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu nền với tùy chọn trong suốt */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <div className="mt-2 flex items-center space-x-2">
          <input
            type="color"
            name="backgroundColor"
            value={
              isTransparent
                ? previousBackgroundColor
                : backgroundColor || "#ffffff"
            }
            onChange={(e) => {
              if (!isTransparent) {
                debouncedEditColor("backgroundColor", e.target.value);
              }
            }}
            disabled={isTransparent}
            className="mt-1 block w-1/2"
          />
          <label className="flex items-center space-x-1">
            <input
              type="checkbox"
              checked={isTransparent}
              onChange={handleTransparentToggle}
              className="form-checkbox h-5 w-5 text-indigo-600"
            />
            <span className="text-sm text-gray-700">Nền trong suốt</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default TextEditor;
