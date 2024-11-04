import React, { useCallback, useEffect, useState } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { Property } from "csstype";
import BorderTopStyle = Property.BorderTopStyle;
import { LineType } from "@/types/layout";

const LineEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const { backgroundColor, subtype, lineThickness } = data as LineType;
  const [lineColor, setLineColor] = useState<string>(
    backgroundColor || "#000000",
  );

  const debounceEditColor = useCallback(
    debounce((color: string) => {
      updateData({ backgroundColor: color });
    }, 200),
    [updateData],
  );

  useEffect(() => {
    return () => {
      debounceEditColor.cancel();
    };
  }, [debounceEditColor]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    if (subtype === undefined || subtype === null) {
      updateData({ subtype: "solid" });
    }
    if (lineThickness === undefined || lineThickness === null) {
      updateData({ lineThickness: 2 });
    }
    if (backgroundColor === undefined || backgroundColor === null) {
      updateData({ backgroundColor: "#000000" });
      setLineColor("#000000");
    }
  }, [data, updateData]);

  const handleLineColorChange = (value: string) => {
    setLineColor(value);
    debounceEditColor(value);
  };

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa Line Style */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu đường kẻ:
        </label>
        <select
          name="lineStyle"
          value={subtype || "solid"}
          onChange={(e) => {
            updateData({
              subtype: e.target.value as BorderTopStyle | undefined,
            });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="solid">Liền Mạch</option>
          <option value="dashed">Nét Đứt</option>
          <option value="dotted">Chấm Chấm</option>
        </select>
      </div>

      {/* Chỉnh sửa Line Color */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu đường kẻ:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={lineColor}
          onChange={(e) => {
            handleLineColorChange(e.target.value);
          }}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Chỉnh sửa Line Thickness */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Đồ dày đường kẻ (px):
        </label>
        <input
          type="number"
          name="lineThickness"
          value={lineThickness || 2}
          onChange={(e) => {
            const value = parseInt(e.target.value, 10);
            updateData({ lineThickness: isNaN(value) ? 2 : value });
          }}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>
    </div>
  );
};

export default LineEditor;
