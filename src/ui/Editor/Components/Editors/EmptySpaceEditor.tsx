import React, { useCallback, useEffect } from "react";
import { EmptySpaceType } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const EmptySpaceEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const { borderColor, borderThickness, borderRadius } = data as EmptySpaceType;

  // Hàm để cập nhật dữ liệu một phần
  const updatePartialData = (partialData: Partial<EmptySpaceType>) => {
    updateData({
      ...data,
      ...partialData,
    });
  };

  // Debounce cho việc cập nhật màu sắc
  const debounceUpdateColor = useCallback(
    debounce((newColor: string) => {
      updatePartialData({ borderColor: newColor });
    }, 200),
    [updatePartialData],
  );

  // Debounce cho việc cập nhật các thuộc tính khác nếu cần
  const debounceUpdate = useCallback(
    debounce((property: keyof EmptySpaceType, value: unknown) => {
      updatePartialData({ [property]: value });
    }, 200),
    [updatePartialData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdateColor.cancel();
      debounceUpdate.cancel();
    };
  }, [debounceUpdateColor, debounceUpdate]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    const defaultValues: Partial<EmptySpaceType> = {};

    if (borderRadius === undefined || borderRadius === null) {
      defaultValues.borderRadius = 0;
    }
    if (borderThickness === undefined || borderThickness === null) {
      defaultValues.borderThickness = 1;
    }
    if (borderColor === undefined || borderColor === null) {
      defaultValues.borderColor = "#000000";
    }

    if (Object.keys(defaultValues).length > 0) {
      updateData(defaultValues);
    }
  }, [data, updateData, borderRadius, borderThickness, borderColor]);

  return (
    <div className="space-y-4">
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
            debounceUpdateColor(e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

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
            if (!isNaN(value) && value >= 0) {
              debounceUpdate("borderThickness", value);
            } else {
              // Nếu người dùng nhập giá trị không hợp lệ, đặt về mặc định
              debounceUpdate("borderThickness", 0);
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Bo Tròn */}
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
            if (!isNaN(value) && value >= 0) {
              debounceUpdate("borderRadius", value);
            } else {
              // Nếu người dùng nhập giá trị không hợp lệ, đặt về mặc định
              debounceUpdate("borderRadius", 0);
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>
    </div>
  );
};

export default EmptySpaceEditor;
