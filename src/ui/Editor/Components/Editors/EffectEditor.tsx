import { EffectList, EffectType } from "@/types/layout";
import React, { useEffect, useState } from "react";
import { EditorComponentProps } from "@/types/editor";

const EffectEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    appearEffect: appearEffectData,
    hoverEffect: hoverEffectData,
    clickEffect: clickEffectData,
  } = data as EffectType;
  const [appearEffect, setAppearEffect] = useState<EffectList>(
    appearEffectData || "none",
  );
  const [hoverEffect, setHoverEffect] = useState<EffectList>(
    hoverEffectData || "none",
  );
  const [clickEffect, setClickEffect] = useState<EffectList>(
    clickEffectData || "none",
  );

  const effectOptions = [
    { value: "none", label: "Không có" },
    { value: "zoomIn", label: "Phóng to vào" },
    { value: "zoomOut", label: "Thu nhỏ ra" },
    { value: "fadeIn", label: "Hiện dần" },
    { value: "fadeOut", label: "Mờ dần" },
    { value: "partialFade", label: "Mờ 50%" },
    { value: "continuousRotate", label: "Xoay liên tục" },
    { value: "bounceUp", label: "Nảy lên" },
    { value: "bounceDown", label: "Nảy xuống" },
    { value: "bounceLeft", label: "Nảy trái" },
    { value: "bounceRight", label: "Nảy phải" },
    { value: "slideInLeft", label: "Trượt trái" },
    { value: "slideInRight", label: "Trượt phải" },
    { value: "slideInUp", label: "Trượt lên" },
    { value: "slideInDown", label: "Trượt xuống" },
    { value: "flipX", label: "Lật X" },
    { value: "flipY", label: "Lật Y" },
    { value: "shake", label: "Lắc" },
    { value: "blackAndWhite", label: "Trắng đen" },
    { value: "pulse", label: "Đập nhịp" },
    { value: "grow", label: "Tăng kích thước" },
    { value: "shrink", label: "Giảm kích thước" },
  ];

  useEffect(() => {
    updateData({ appearEffect, hoverEffect, clickEffect });
  }, [appearEffect, hoverEffect, clickEffect]);

  return (
    <div className="space-y-4">
      {/* Khu vực chỉnh hiệu ứng khi xuất hiện */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng khi xuất hiện
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={appearEffect}
          onChange={(e) => setAppearEffect(e.target.value as EffectList)}
        >
          {effectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Khu vực chỉnh hiệu ứng khi hover */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng khi hover
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={hoverEffect}
          onChange={(e) => setHoverEffect(e.target.value as EffectList)}
        >
          {effectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Khu vực chỉnh hiệu ứng khi click */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng khi click
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={clickEffect}
          onChange={(e) => setClickEffect(e.target.value as EffectList)}
        >
          {effectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default EffectEditor;
