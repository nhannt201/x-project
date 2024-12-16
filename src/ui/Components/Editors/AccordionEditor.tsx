// src/components/AccordionEditor.tsx

import React, { useCallback, useEffect, useState } from "react";
import { AccordionType, AccordionItem, FontWeight } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { v4 as uuidv4 } from "uuid";

const AccordionEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    items,
    backgroundColor,
    textColor,
    borderRadius,
    borderColor,
    borderThickness,
    fontSize,
    fontWeight,
    isBorderRadiusAuto, // Lấy thuộc tính này từ data
  } = data as AccordionType;

  const [accordionItems, setAccordionItems] = useState<AccordionItem[]>(
    items || [],
  );
  const [autoBorderRadius, setAutoBorderRadius] = useState<boolean>(
    isBorderRadiusAuto ?? false, // Sử dụng giá trị mặc định nếu undefined
  );

  // Tạo hàm debounce riêng cho các trường màu với độ trễ 200ms
  const debounceColorUpdate = useCallback(
    debounce((property: keyof AccordionType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounceColorUpdate khi component bị unmount
  useEffect(() => {
    return () => {
      debounceColorUpdate.cancel();
    };
  }, [debounceColorUpdate]);

  // Cập nhật giá trị tự động cho borderRadius
  useEffect(() => {
    if (autoBorderRadius) {
      // Nếu tự động, đặt giá trị borderRadius mặc định hoặc tính toán
      updateData({ borderRadius: 8 }); // Cập nhật ngay lập tức không dùng debounce
    }
  }, [autoBorderRadius, updateData]);

  // Cập nhật các thuộc tính mặc định
  useEffect(() => {
    const defaultValues: Partial<AccordionType> = {};

    if (borderRadius === undefined || borderRadius === null) {
      defaultValues.borderRadius = 0;
    }
    if (borderThickness === undefined || borderThickness === null) {
      defaultValues.borderThickness = 0;
    }
    if (backgroundColor === undefined || backgroundColor === null) {
      defaultValues.backgroundColor = "#ffffff";
    }
    if (fontSize === undefined || fontSize === null) {
      defaultValues.fontSize = 16;
    }
    if (fontWeight === undefined || fontWeight === null) {
      defaultValues.fontWeight = "normal";
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [
    data,
    updateData,
    backgroundColor,
    borderRadius,
    borderThickness,
    fontSize,
    fontWeight,
  ]);

  // Cập nhật các mục Accordion
  const handleItemChange = (
    id: string,
    field: keyof AccordionItem,
    value: string,
  ) => {
    const updatedItems = accordionItems.map((item) =>
      item.id === id ? { ...item, [field]: value } : item,
    );
    setAccordionItems(updatedItems);
    updateData({ items: updatedItems }); // Cập nhật ngay lập tức
  };

  const addItem = () => {
    const newItem: AccordionItem = {
      id: uuidv4(),
      title: "Tiêu đề mới",
      content: "Nội dung mới",
    };
    const updatedItems = [...accordionItems, newItem];
    setAccordionItems(updatedItems);
    updateData({ items: updatedItems }); // Cập nhật ngay lập tức
  };

  const removeItem = (id: string) => {
    const updatedItems = accordionItems.filter((item) => item.id !== id);
    setAccordionItems(updatedItems);
    updateData({ items: updatedItems }); // Cập nhật ngay lập tức
  };

  return (
    <div className="space-y-6">
      {/* Chỉnh sửa Màu Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={backgroundColor || "#ffffff"}
          onChange={(e) => {
            debounceColorUpdate("backgroundColor", e.target.value); // Sử dụng debounce cho màu nền
          }}
          className="mt-1 block w-full"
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
          value={textColor || "#000000"}
          onChange={(e) => {
            debounceColorUpdate("textColor", e.target.value); // Sử dụng debounce cho màu chữ
          }}
          className="mt-1 block w-full"
        />
      </div>
      {/* Toggle Bo Góc Tự Động */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="autoBorderRadius"
          checked={autoBorderRadius}
          onChange={(e) => {
            setAutoBorderRadius(e.target.checked);
            updateData({ isBorderRadiusAuto: e.target.checked }); // Cập nhật ngay lập tức
          }}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
        />
        <label
          htmlFor="autoBorderRadius"
          className="ml-2 block text-sm text-gray-700"
        >
          Bo Góc Tự Động
        </label>
      </div>
      {/* Chỉnh sửa Bo Tròn */}
      {!autoBorderRadius && (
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
                updateData({ borderRadius: value }); // Cập nhật ngay lập tức
              } else {
                updateData({ borderRadius: 0 }); // Cập nhật ngay lập tức
              }
            }}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            min={0}
          />
        </div>
      )}
      {/* Chỉnh sửa Độ dày đường viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ dày đường viền (px):
        </label>
        <input
          type="number"
          name="borderThickness"
          value={borderThickness || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              updateData({ borderThickness: value }); // Cập nhật ngay lập tức
            } else {
              updateData({ borderThickness: 0 }); // Cập nhật ngay lập tức
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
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
          value={borderColor || "#000000"}
          onChange={(e) => {
            debounceColorUpdate("borderColor", e.target.value); // Sử dụng debounce cho màu viền
          }}
          className="mt-1 block w-full"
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
          value={fontSize || 16}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              updateData({ fontSize: value }); // Cập nhật ngay lập tức
            } else {
              updateData({ fontSize: 16 }); // Cập nhật ngay lập tức
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/*Chỉnh sửa Trọng Lượng Font*/}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Trọng Lượng Font:
        </label>
        <select
          name="fontWeight"
          value={fontWeight || "normal"}
          onChange={(e) => {
            const value = e.target.value;
            const numericValue = Number(value);
            const validWeights = [
              "normal",
              "bold",
              "bolder",
              "lighter",
            ] as const;

            // Kiểm tra xem giá trị có phải là một trong các giá trị chuỗi hợp lệ hay không
            if (validWeights.includes(value as (typeof validWeights)[number])) {
              updateData({
                fontWeight: value as FontWeight,
              });
            }
            // Kiểm tra xem giá trị có phải là một số hợp lệ trong khoảng từ 100 đến 900 hay không
            else if (
              !isNaN(numericValue) &&
              numericValue >= 100 &&
              numericValue <= 900
            ) {
              updateData({
                fontWeight: numericValue as FontWeight,
              });
            }
            // Nếu không hợp lệ, có thể đặt một giá trị mặc định hoặc không làm gì
            else {
              // Ví dụ: Đặt lại về 'normal' nếu giá trị không hợp lệ
              updateData({
                fontWeight: "normal" as FontWeight,
              });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="bolder">Đậm hơn</option>
          <option value="lighter">Nhẹ hơn</option>
          <option value="100">100</option>
          <option value="200">200</option>
          <option value="300">300</option>
          <option value="400">400</option>
          <option value="500">500</option>
          <option value="600">600</option>
          <option value="700">700</option>
          <option value="800">800</option>
          <option value="900">900</option>
        </select>
      </div>
      {/* Quản lý các mục Accordion */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-700">
          Quản Lý Các Mục Accordion
        </h3>
        {accordionItems.map((item, index) => (
          <div key={item.id} className="p-4 border border-gray-300 rounded-md">
            <div className="flex justify-between items-center">
              <h4 className="text-md font-semibold">Mục {index + 1}</h4>
              <button
                onClick={() => removeItem(item.id)}
                className="text-red-500 hover:text-red-700"
              >
                Xóa
              </button>
            </div>
            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700">
                Tiêu Đề:
              </label>
              <input
                type="text"
                value={item.title}
                onChange={(e) =>
                  handleItemChange(item.id, "title", e.target.value)
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700">
                Nội Dung:
              </label>
              <textarea
                value={item.content}
                onChange={(e) =>
                  handleItemChange(item.id, "content", e.target.value)
                }
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        ))}
        <button
          onClick={addItem}
          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Thêm Mục
        </button>
      </div>
    </div>
  );
};

export default AccordionEditor;
