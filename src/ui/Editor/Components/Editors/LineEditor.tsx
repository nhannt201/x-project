// src/components/editors/LineEditor.tsx
import React, { useCallback, useEffect, useState } from "react";
import debounce from "lodash/debounce";
import { ComponentType } from "@/types/layout";

type LineEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const LineEditor: React.FC<LineEditorProps> = ({
  component,
  editComponent,
}) => {
  // Trạng thái để kiểm soát giá trị đầu vào màu sắc
  const [lineColor, setLineColor] = useState<string>(
    component.backgroundColor || "#000000",
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu sắc
  const debounceEditColor = useCallback(
    debounce((color: string) => {
      editComponent({ backgroundColor: color });
    }, 200),
    [editComponent],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceEditColor.cancel();
    };
  }, [debounceEditColor]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    if (component.subtype === undefined || component.subtype === null) {
      editComponent({ subtype: "solid" });
    }
    if (
      component.lineThickness === undefined ||
      component.lineThickness === null
    ) {
      editComponent({ lineThickness: 2 });
    }
    if (
      component.backgroundColor === undefined ||
      component.backgroundColor === null
    ) {
      editComponent({ backgroundColor: "#000000" });
      setLineColor("#000000");
    }
  }, [component, editComponent]);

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
          value={component.subtype || "solid"}
          onChange={(e) => {
            editComponent({ subtype: e.target.value });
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
          value={component.lineThickness || 2}
          onChange={(e) => {
            const value = parseInt(e.target.value, 10);
            editComponent({ lineThickness: isNaN(value) ? 2 : value });
          }}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
        />
      </div>
    </div>
  );
};

export default LineEditor;
