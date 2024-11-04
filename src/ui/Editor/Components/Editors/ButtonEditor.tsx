import React, { useCallback, useEffect, useState } from "react";
import { ButtonType } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";

const ButtonEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    borderRadius,
    customWidth,
    customHeight,
    borderThickness,
    hoverBackgroundColor,
    backgroundColor,
    content,
    textColor,
    borderColor,
  } = data as ButtonType;
  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    customWidth === "auto" || customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    customHeight === "auto" || customHeight === undefined,
  );

  // Tạo một hàm debounce cho việc chỉnh sửa màu
  const debounceColor = useCallback(
    debounce((property: keyof ButtonType, value: string) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceColor.cancel();
    };
  }, [debounceColor]);

  // Đảm bảo các thuộc tính mặc định
  useEffect(() => {
    if (borderRadius === undefined || borderRadius === null) {
      updateData({ borderRadius: 0 }); // Giá trị mặc định cho borderRadius là 0
    }
    if (borderThickness === undefined || borderThickness === null) {
      updateData({ borderThickness: 0 }); // Giá trị mặc định cho borderThickness là 0
    }
    if (customWidth === undefined || customWidth === null) {
      updateData({ customWidth: "auto" }); // Giá trị mặc định cho customWidth là 'auto'
      setIsWidthAuto(true);
    }
    if (customHeight === undefined || customHeight === null) {
      updateData({ customHeight: "auto" }); // Giá trị mặc định cho customHeight là 'auto'
      setIsHeightAuto(true);
    }
    if (hoverBackgroundColor === undefined || hoverBackgroundColor === null) {
      updateData({
        hoverBackgroundColor: hoverBackgroundColor || "#000000",
      }); // Giá trị mặc định cho hoverBackgroundColor
    }
  }, [data, updateData]);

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
      {/* Chỉnh sửa Nội Dung Nút */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Văn Bản Nút:
        </label>
        <input
          type="text"
          name="content"
          value={content || ""}
          onChange={(e) => {
            updateData({ content: e.target.value });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Chỉnh sửa Màu Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={backgroundColor || "#000000"}
          onChange={(e) => {
            debounceColor("backgroundColor", e.target.value);
            // Cập nhật hoverBackgroundColor để mặc định bằng backgroundColor nếu không được chỉnh sửa
            updateData({ backgroundColor: e.target.value });
          }}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh sửa Màu Hover */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Hover:
        </label>
        <input
          type="color"
          name="hoverBackgroundColor"
          value={hoverBackgroundColor || backgroundColor || "#000000"}
          onChange={(e) => {
            debounceColor("hoverBackgroundColor", e.target.value);
          }}
          className="mt-1 block w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Viền:
        </label>
        <input
          type="color"
          name="borderColor"
          value={borderColor || "#000000"}
          onChange={(e) => {
            debounceColor("borderColor", e.target.value);
            updateData({ borderColor: e.target.value });
          }}
          className="mt-1 block w-full"
        />
      </div>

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
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              updateData({ borderThickness: 0 });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>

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
            debounceColor("textColor", e.target.value);
          }}
          className="mt-1 block w-full"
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
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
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
                handleWidthChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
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
                  : 100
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
                handleHeightChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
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
                  : 100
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

export default ButtonEditor;
