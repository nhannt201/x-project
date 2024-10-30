import { ComponentType } from "@/types/layout";
import React, { useEffect, useState } from "react";

interface EffectEditorProps {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
}

const EffectEditor: React.FC<EffectEditorProps> = ({
  component,
  editComponent,
}) => {
  const [effectType, setEffectType] = useState(component.effectType || "none");

  const effectOptions = [
    { value: "none", label: "Không có" },
    { value: "zoomIn", label: "Zoom In" },
    { value: "zoomOut", label: "Zoom Out" },
    { value: "fadeIn", label: "Fade In" },
    { value: "fadeOut", label: "Fade Out" },
    { value: "rotate", label: "Xoay" },
    { value: "bounce", label: "Nhảy lên xuống" },
  ];

  useEffect(() => {
    editComponent({ effectType });
  }, [effectType]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={effectType}
          onChange={(e) => setEffectType(e.target.value)}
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
