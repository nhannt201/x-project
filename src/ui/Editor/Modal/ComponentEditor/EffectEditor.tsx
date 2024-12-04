import { EffectList, EffectType } from "@/types/layout";
import React, { useEffect, useState } from "react";
import { EditorComponentProps } from "@/types/editor";

const EffectEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    appearEffect: appearEffectData,
    hideEffect: hideEffectData,
    hoverEffect: hoverEffectData,
    clickEffect: clickEffectData,
    hiddenByDefault: hiddenByDefaultData,
    isVisibleOnScroll: isVisibleOnScrollData = false,
    rotation: rotationData = 0,
  } = data as EffectType;

  const [appearEffect, setAppearEffect] = useState<EffectList>(
    appearEffectData || "none",
  );
  const [hideEffect, setHideEffect] = useState<EffectList>(
    hideEffectData || "none",
  );
  const [hoverEffect, setHoverEffect] = useState<EffectList>(
    hoverEffectData || "none",
  );
  const [clickEffect, setClickEffect] = useState<EffectList>(
    clickEffectData || "none",
  );
  const [hiddenByDefault, setHiddenByDefault] = useState<boolean>(
    hiddenByDefaultData || false,
  );

  const [isVisibleOnScroll, setIsVisibleOnScroll] = useState<boolean>(
    isVisibleOnScrollData || false,
  );

  const [rotation, setRotation] = useState<number>(rotationData);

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
    { value: "moveLeft", label: "Di chuyển sang trái" },
    { value: "moveRight", label: "Di chuyển sang phải" },
  ];

  const hideEffectOptions = [
    { value: "none", label: "Không có" },
    { value: "zoomOut", label: "Thu nhỏ ra" },
    { value: "fadeOut", label: "Mờ dần" },
    { value: "slideOutLeft", label: "Trượt Ra Trái" },
    { value: "slideOutRight", label: "Trượt Ra Phải" },
    { value: "slideOutUp", label: "Trượt Ra Trên" },
    { value: "slideOutDown", label: "Trượt Ra Dưới" },
  ];

  useEffect(() => {
    updateData({
      appearEffect,
      hideEffect,
      hoverEffect,
      clickEffect,
      hiddenByDefault,
      isVisibleOnScroll,
      rotation,
    });
  }, [
    appearEffect,
    hideEffect,
    hoverEffect,
    clickEffect,
    hiddenByDefault,
    isVisibleOnScroll,
    rotation,
  ]);

  return (
    <div className="space-y-4">
      {/* Checkbox chọn ẩn đi mặc định */}
      <div className="flex items-center">
        <input
          id="hiddenByDefault"
          type="checkbox"
          checked={hiddenByDefault}
          onChange={(e) => setHiddenByDefault(e.target.checked)}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
        />
        <label
          htmlFor="hiddenByDefault"
          className="ml-2 block text-sm text-gray-900"
        >
          Mặc định ẩn thành phần này
        </label>
      </div>

      {/* Checkbox chọn ẩn đi mặc định */}
      <div className="flex items-center">
        <input
          id="isVisibleOnScroll"
          type="checkbox"
          checked={isVisibleOnScroll}
          onChange={(e) => setIsVisibleOnScroll(e.target.checked)}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
        />
        <label
          htmlFor="isVisibleOnScroll"
          className="ml-2 block text-sm text-gray-900"
        >
          Hiển thị thành phần này khi cuộn đến
        </label>
      </div>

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

      {/* Khu vực chỉnh hiệu ứng khi ẩn đi */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng khi ẩn đi
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={hideEffect}
          onChange={(e) => setHideEffect(e.target.value as EffectList)}
        >
          {hideEffectOptions.map((option) => (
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

      {/* Khu vực chỉnh góc xoay */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Xoay thành phần (0 - 180 độ)
        </label>
        <input
          type="range"
          min="0"
          max="180"
          value={rotation}
          onChange={(e) => setRotation(Number(e.target.value))}
          className="mt-1 block w-full"
        />
        <div className="text-sm text-gray-500 mt-1">
          Góc hiện tại: {rotation}°
        </div>
      </div>
    </div>
  );
};

export default EffectEditor;
