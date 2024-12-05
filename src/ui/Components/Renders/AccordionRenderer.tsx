// src/components/AccordionRenderer.tsx

import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { AccordionType } from "@/types/layout";

const AccordionRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    items,
    backgroundColor,
    textColor,
    borderRadius,
    borderColor,
    borderThickness,
    fontSize,
    fontWeight,
    isBorderRadiusAuto, // Nếu bạn đã thêm thuộc tính này
  } = data as AccordionType;

  // Tính toán borderRadius dựa trên isBorderRadiusAuto
  const computedBorderRadius = isBorderRadiusAuto
    ? "8px" // Giá trị mặc định khi tự động (có thể thay đổi theo yêu cầu)
    : borderRadius
      ? `${borderRadius}px`
      : "0px";

  // Tính toán border dựa trên borderThickness và borderColor
  let borderStyle = "none";
  if (borderThickness && borderThickness > 0) {
    borderStyle = borderColor
      ? `${borderThickness}px solid ${borderColor}`
      : "1px solid #e5e7eb"; // Màu viền mặc định nếu borderColor không được định nghĩa
  }

  return (
    <div
      className="w-full"
      style={{
        backgroundColor: backgroundColor || "#ffffff",
        color: textColor || "#000000",
        borderRadius: computedBorderRadius,
        border: borderStyle,
        fontSize: fontSize ? `${fontSize}px` : "16px",
        fontWeight: fontWeight || "normal",
      }}
    >
      {items && items.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {items.map((item) => (
            <AccordionItem key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <p className="p-4">Không có mục nào trong Accordion.</p>
      )}
    </div>
  );
};

type AccordionItemProps = {
  item: {
    id: string;
    title: string;
    content: string;
  };
};

const AccordionItem: React.FC<AccordionItemProps> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 focus:outline-none"
      >
        <span>{item.title}</span>
        <svg
          className={`w-5 h-5 transform transition-transform duration-200 ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200">{item.content}</div>
      )}
    </div>
  );
};

export default AccordionRenderer;
