import React, { useEffect, useCallback } from "react";
import {
  ShapeBorderEffectType,
  ShapeNameType,
  BorderEffectType,
} from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const ShapeBorderEffectEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    shapeType = "rectangle",
    borderColor = "#000000",
    borderWidth = 2,
    backgroundColor = "#ffffff",
    isTransparent = false,
    padding = 10,
    borderEffect = "solid",
    repeatEffect = false,
  } = data as ShapeBorderEffectType;

  const debounceUpdate = useCallback(
    debounce((property: keyof ShapeBorderEffectType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  return (
    <div className="space-y-4">
      {/* Loại Hình */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Loại hình:
        </label>
        <select
          value={shapeType}
          onChange={(e) =>
            updateData({ shapeType: e.target.value as ShapeNameType })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="rectangle">Hình chữ nhật</option>
          <option value="circle">Hình tròn</option>
          <option value="triangle">Hình tam giác</option>
        </select>
      </div>

      {/* Hiệu ứng border */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng viền:
        </label>
        <select
          value={borderEffect}
          onChange={(e) =>
            updateData({ borderEffect: e.target.value as BorderEffectType })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="solid">Liền</option>
          <option value="dashed">Nét đứt</option>
          <option value="dotted">Chấm</option>
        </select>
      </div>

      {/* Màu Border */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu border:
        </label>
        <input
          type="color"
          value={borderColor}
          onChange={(e) => debounceUpdate("borderColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Độ rộng Border */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ rộng border (px):
        </label>
        <input
          type="number"
          value={borderWidth ?? 0.1}
          onChange={(e) => {
            if (parseFloat(e.target.value) <= 0) {
              updateData({ borderWidth: 0 });
              return;
            }
            updateData({ borderWidth: parseFloat(e.target.value) });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          max={20}
          step={0.1}
        />
      </div>

      {/* Màu nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu nền:
        </label>
        <input
          type="color"
          value={backgroundColor ?? "#000000"}
          onChange={(e) => debounceUpdate("backgroundColor", e.target.value)}
          className="mt-1 block w-full"
          disabled={isTransparent}
        />
      </div>

      {/* Chọn nền trong suốt */}
      <div className="flex items-center">
        <input
          id="isTransparent"
          type="checkbox"
          checked={isTransparent}
          onChange={(e) => updateData({ isTransparent: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label
          htmlFor="isTransparent"
          className="ml-2 block text-sm text-gray-700"
        >
          Nền trong suốt
        </label>
      </div>

      {/* Padding */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Padding (px):
        </label>
        <input
          type="number"
          value={padding ?? 10}
          onChange={(e) => updateData({ padding: parseInt(e.target.value) })}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          max={100}
        />
      </div>

      <div className="flex items-center">
        <input
          id="repeatEffect"
          type="checkbox"
          checked={repeatEffect}
          onChange={(e) => updateData({ repeatEffect: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label
          htmlFor="repeatEffect"
          className="ml-2 block text-sm text-gray-700"
        >
          Lặp lại hiệu ứng
        </label>
      </div>
    </div>
  );
};

export default ShapeBorderEffectEditor;
