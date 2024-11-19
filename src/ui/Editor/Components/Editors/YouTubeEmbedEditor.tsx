// YouTubeEmbedEditor.tsx
import React, { useCallback, useEffect, useState } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { YouTubeEmbedType } from "@/types/layout";

const YouTubeEmbedEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    url,
    borderRadius,
    customWidth,
    customHeight,
    borderThickness,
    borderColor,
  } = data as YouTubeEmbedType;

  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    customWidth === "auto" || customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    customHeight === "auto" || customHeight === undefined,
  );

  // Hàm debounce cho việc cập nhật dữ liệu
  const debounceUpdate = useCallback(
    debounce((property: keyof YouTubeEmbedType, value: string | number) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    if (borderRadius === undefined || borderRadius === null) {
      updateData({ borderRadius: 0 });
    }
    if (borderThickness === undefined || borderThickness === null) {
      updateData({ borderThickness: 0 });
    }
    if (customWidth === undefined || customWidth === null) {
      updateData({ customWidth: "auto" });
      setIsWidthAuto(true);
    }
    if (customHeight === undefined || customHeight === null) {
      updateData({ customHeight: "auto" });
      setIsHeightAuto(true);
    }
    if (borderColor === undefined || borderColor === null) {
      updateData({ borderColor: "#000000" });
    }
    if (url === undefined || url === null) {
      updateData({ url: "" });
    }
  }, [data, updateData, borderColor, url]);

  const handleWidthChange = (value: string | number) => {
    if (value === "auto") {
      updateData({ customWidth: "auto" });
      setIsWidthAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updateData({
        customWidth: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsWidthAuto(false);
    }
  };

  const handleHeightChange = (value: string | number) => {
    if (value === "auto") {
      updateData({ customHeight: "auto" });
      setIsHeightAuto(true);
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updateData({
        customHeight: isNaN(numericValue) ? "auto" : numericValue,
      });
      setIsHeightAuto(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Chỉnh sửa URL YouTube */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          URL YouTube:
        </label>
        <input
          type="text"
          name="url"
          value={url || ""}
          onChange={(e) => {
            debounceUpdate("url", e.target.value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="https://www.youtube.com/watch?v=..."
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
            debounceUpdate("borderColor", e.target.value);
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
            if (!isNaN(value)) {
              updateData({ borderThickness: value });
            } else {
              updateData({ borderThickness: 0 });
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
            if (!isNaN(value)) {
              updateData({ borderRadius: value });
            } else {
              updateData({ borderRadius: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

      {/* Chỉnh sửa Chiều Rộng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Rộng:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="widthAuto"
            checked={isWidthAuto}
            onChange={(e) => {
              if (e.target.checked) {
                handleWidthChange("auto");
              } else {
                handleWidthChange(640); // Giá trị mặc định khi bỏ chọn "Tự động"
              }
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="widthAuto" className="text-sm text-gray-700">
            Tự động
          </label>
          <input
            type="number"
            name="customWidth"
            value={
              isWidthAuto
                ? ""
                : typeof customWidth === "number"
                  ? customWidth
                  : 640
            }
            onChange={(e) => {
              handleWidthChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isWidthAuto}
            min={1}
          />
        </div>
      </div>

      {/* Chỉnh sửa Chiều Cao */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều Cao:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="heightAuto"
            checked={isHeightAuto}
            onChange={(e) => {
              if (e.target.checked) {
                handleHeightChange("auto");
              } else {
                handleHeightChange(360); // Giá trị mặc định khi bỏ chọn "Tự động"
              }
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="heightAuto" className="text-sm text-gray-700">
            Tự động
          </label>
          <input
            type="number"
            name="customHeight"
            value={
              isHeightAuto
                ? ""
                : typeof customHeight === "number"
                  ? customHeight
                  : 360
            }
            onChange={(e) => {
              handleHeightChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isHeightAuto}
            min={1}
          />
        </div>
      </div>
    </div>
  );
};

export default YouTubeEmbedEditor;
