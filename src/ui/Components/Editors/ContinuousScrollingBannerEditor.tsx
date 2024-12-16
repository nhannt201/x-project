// src/components/ContinuousScrollingBannerEditor.tsx

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ContinuousScrollingBannerType, FontWeight } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const predefinedGradients: { label: string; value: string }[] = [
  {
    label: "Hoàng Hôn",
    value: "linear-gradient(to right, #fcb045, #fd1d1d, #833ab4)",
  },
  {
    label: "Biển Cả",
    value: "linear-gradient(to right, #00c6ff, #0072ff)",
  },
  {
    label: "Xoáy",
    value: "linear-gradient(45deg, #ff6b6b, #fbc531)",
  },
  // Thêm các gradient khác nếu cần
];

const ContinuousScrollingBannerEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    text,
    backgroundOption = "gradient",
    backgroundGradient = "linear-gradient(to right, #fcb045, #fd1d1d, #833ab4)",
    backgroundColor = "#fcb045",
    textColor,
    fontSize,
    fontWeight,
    scrollDuration,
  } = data as ContinuousScrollingBannerType;

  // Tạo hàm updateData với debounce cho các trường màu sắc và lựa chọn gradient đã định sẵn
  const debounceUpdateCl = useCallback(
    debounce(
      (property: keyof ContinuousScrollingBannerType, value: unknown) => {
        updateData({ [property]: value });
      },
      200,
    ),
    [updateData],
  );

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    const defaultValues: Partial<ContinuousScrollingBannerType> = {};

    if (text === undefined) {
      defaultValues.text = "Không có gì quý hơn độc lập tự do. ";
    }
    if (backgroundOption === undefined) {
      defaultValues.backgroundOption = "gradient";
    }
    if (backgroundOption === "gradient" && backgroundGradient === undefined) {
      defaultValues.backgroundGradient =
        "linear-gradient(to right, #fcb045, #fd1d1d, #833ab4)";
    }
    if (backgroundOption === "solid" && backgroundColor === undefined) {
      defaultValues.backgroundColor = "#fcb045";
    }
    if (textColor === undefined) {
      defaultValues.textColor = "#ffffff";
    }
    if (fontSize === undefined) {
      defaultValues.fontSize = 24;
    }
    if (fontWeight === undefined) {
      defaultValues.fontWeight = "bold";
    }
    if (scrollDuration === undefined) {
      defaultValues.scrollDuration = 60;
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [
    data,
    updateData,
    text,
    backgroundOption,
    backgroundGradient,
    backgroundColor,
    textColor,
    fontSize,
    fontWeight,
    scrollDuration,
  ]);

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Văn Bản */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Văn Bản:
        </label>
        <input
          type="text"
          name="text"
          value={text || ""}
          onChange={(e) => {
            updateData({ text: e.target.value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Chỉnh sửa Lựa Chọn Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Lựa Chọn Nền:
        </label>
        <select
          name="backgroundOption"
          value={backgroundOption}
          onChange={(e) => {
            updateData({
              backgroundOption: e.target.value as "gradient" | "solid",
            });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="gradient">Gradient</option>
          <option value="solid">Màu Nền Tùy Chỉnh</option>
        </select>
      </div>

      {/* Chỉnh sửa Gradient Nền */}
      {backgroundOption === "gradient" && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Gradient Nền:
            </label>
            <select
              name="backgroundGradient"
              value={backgroundGradient}
              onChange={(e) => {
                const selectedValue = e.target.value;
                if (selectedValue === "") {
                  // Nếu chọn "Tùy chỉnh...", không sử dụng debounce
                  updateData({ backgroundGradient: "" });
                } else {
                  debounceUpdateCl("backgroundGradient", selectedValue);
                }
              }}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              {predefinedGradients.map((gradient) => (
                <option key={gradient.value} value={gradient.value}>
                  {gradient.label}
                </option>
              ))}
              <option value="">Tùy chỉnh...</option>
            </select>
          </div>

          {/* Nếu người dùng chọn tùy chọn "Tùy chỉnh...", hiển thị input để nhập gradient */}
          {predefinedGradients.find((g) => g.value === backgroundGradient) ===
            undefined && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nhập Gradient:
              </label>
              <input
                type="text"
                name="customGradient"
                value={backgroundGradient}
                onChange={(e) => {
                  // Cập nhật ngay lập tức mà không sử dụng debounce
                  updateData({ backgroundGradient: e.target.value });
                }}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Ví dụ: linear-gradient(to right, #123456, #654321)"
              />
            </div>
          )}
        </>
      )}

      {/* Chỉnh sửa Màu Nền Tùy Chỉnh */}
      {backgroundOption === "solid" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Màu Nền:
          </label>
          <input
            type="color"
            name="backgroundColor"
            value={backgroundColor || "#fcb045"}
            onChange={(e) => {
              debounceUpdateCl("backgroundColor", e.target.value);
            }}
            className="mt-1 block w-full"
          />
        </div>
      )}

      {/* Chỉnh sửa Màu Chữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Chữ:
        </label>
        <input
          type="color"
          name="textColor"
          value={textColor || "#ffffff"}
          onChange={(e) => {
            debounceUpdateCl("textColor", e.target.value);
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
          value={fontSize || 24}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ fontSize: isNaN(value) ? 24 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>

      {/* Chỉnh sửa Trọng Lượng Font */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Trọng Lượng Font:
        </label>
        <select
          name="fontWeight"
          value={fontWeight || "bold"}
          onChange={(e) => {
            const value = e.target.value;
            const validWeights = ["normal", "bold", "bolder", "lighter"];
            const numericValue = Number(value);
            if (
              validWeights.includes(value) ||
              (!isNaN(numericValue) &&
                numericValue >= 100 &&
                numericValue <= 900)
            ) {
              updateData({
                fontWeight: (validWeights.includes(value)
                  ? value
                  : numericValue) as FontWeight,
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

      {/* Chỉnh sửa Thời Gian Cuộn */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời Gian Cuộn (giây):
        </label>
        <input
          type="number"
          name="scrollDuration"
          value={scrollDuration || 60}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            updateData({ scrollDuration: isNaN(value) ? 60 : value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>
    </div>
  );
};

export default ContinuousScrollingBannerEditor;
