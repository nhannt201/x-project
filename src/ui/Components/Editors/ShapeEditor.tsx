// ShapeEditor.tsx
import React, { useState, useCallback, useEffect } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import {
  BorderRadiusCorner,
  BorderRadiusValue,
  ComponentData,
  ShapeType,
} from "@/types/layout";

const ShapeEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    customHeight,
    customWidth,
    backgroundColor = "#000",
    backgroundOpacity = 1, // Giá trị mặc định độ trong suốt
    hoverEnabled = true, // Thuộc tính bật/tắt hover
    hoverColor = "#000",
    hoverOpacity = 1, // Giá trị mặc định độ trong suốt hover
    borderColor = "#000", // Màu viền mặc định
    borderWidth = 1, // Độ dày viền mặc định
    borderRadius,
  } = data as ShapeType;

  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    customWidth === "auto" || customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    customHeight === "auto" || customHeight === undefined,
  );
  const [selectedBorderRadiusPreset, setSelectedBorderRadiusPreset] =
    useState<string>("custom");

  const [borderRadiusState, setBorderRadiusState] = useState<{
    topLeft: BorderRadiusValue;
    topRight: BorderRadiusValue;
    bottomRight: BorderRadiusValue;
    bottomLeft: BorderRadiusValue;
  }>({
    topLeft: { value: 0, unit: "px" },
    topRight: { value: 0, unit: "px" },
    bottomRight: { value: 0, unit: "px" },
    bottomLeft: { value: 0, unit: "px" },
  });

  useEffect(() => {
    if (borderRadius) {
      setBorderRadiusState(borderRadius);
    }
  }, [borderRadius]);

  const MAX_BORDER_RADIUS_PX = 100;
  const MAX_BORDER_RADIUS_PERCENT = 100;

  // Các tùy chọn border-radius nhanh
  const borderRadiusPresets = [
    { label: "Không bo góc", value: "0" },
    { label: "Mọi góc đều 50%", value: "50%" },
  ];

  // Tạo các hàm debounce riêng biệt cho màu, độ trong suốt, viền và hover
  const debouncedEditBackgroundColor = useCallback(
    debounce((newColor: string) => {
      updateData({ backgroundColor: newColor });
    }, 200),
    [updateData],
  );

  const debouncedEditBackgroundOpacity = useCallback(
    debounce((newOpacity: number) => {
      updateData({ backgroundOpacity: newOpacity });
    }, 200),
    [updateData],
  );

  const debouncedEditHoverColor = useCallback(
    debounce((newColor: string) => {
      updateData({ hoverColor: newColor });
    }, 200),
    [updateData],
  );

  const debouncedEditHoverOpacity = useCallback(
    debounce((newOpacity: number) => {
      updateData({ hoverOpacity: newOpacity });
    }, 200),
    [updateData],
  );

  const debouncedEditBorderColor = useCallback(
    debounce((newColor: string) => {
      updateData({ borderColor: newColor });
    }, 200),
    [updateData],
  );

  // Loại bỏ debounce cho độ dày viền
  // Định nghĩa hàm updatePartialData để cập nhật dữ liệu ngay lập tức
  const updatePartialData = (partialData: Partial<ShapeType>) => {
    updateData({
      ...data,
      ...partialData,
    });
  };

  const debouncedToggleHover = useCallback(
    debounce((enabled: boolean) => {
      updateData({ hoverEnabled: enabled });
    }, 200),
    [updateData],
  );

  // Hàm xử lý thay đổi chiều rộng
  const handleWidthChange = (value: string | number) => {
    if (value === "auto") {
      updatePartialData({ customWidth: "auto" });
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updatePartialData({
        customWidth: isNaN(numericValue) ? 100 : numericValue,
      });
    }
  };

  // Hàm xử lý thay đổi chiều cao
  const handleHeightChange = (value: string | number) => {
    if (value === "auto") {
      updatePartialData({ customHeight: "auto" });
    } else {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      updatePartialData({
        customHeight: isNaN(numericValue) ? 100 : numericValue,
      });
    }
  };

  // Hàm xử lý chọn nhanh border-radius
  const handlePresetSelect = (value: string) => {
    setSelectedBorderRadiusPreset(value);
    if (value === "custom") return;

    // Phân tích giá trị preset và cập nhật borderRadiusState
    const parts = value.split(/\s+/);
    const newBorderRadius = { ...borderRadiusState };

    if (value.includes("/")) {
      // Nếu có dấu "/"
      const [horizontal] = value.split("/").map((part) => part.trim());
      const horizontalParts = horizontal.split(" ");

      newBorderRadius.topLeft = parseBorderRadiusPart(horizontalParts[0]);
      newBorderRadius.topRight = parseBorderRadiusPart(
        horizontalParts[1] || horizontalParts[0],
      );
      newBorderRadius.bottomRight = parseBorderRadiusPart(
        horizontalParts[2] || horizontalParts[0],
      );
      newBorderRadius.bottomLeft = parseBorderRadiusPart(
        horizontalParts[3] || horizontalParts[0],
      );
    } else {
      // Không có dấu "/"
      newBorderRadius.topLeft = parseBorderRadiusPart(parts[0]);
      newBorderRadius.topRight = parseBorderRadiusPart(parts[1] || parts[0]);
      newBorderRadius.bottomRight = parseBorderRadiusPart(parts[2] || parts[0]);
      newBorderRadius.bottomLeft = parseBorderRadiusPart(parts[3] || parts[0]);
    }

    setBorderRadiusState(newBorderRadius);
    updatePartialData({ borderRadius: newBorderRadius });
  };

  // Hàm hỗ trợ phân tích một phần của border-radius
  const parseBorderRadiusPart = (part: string): BorderRadiusValue => {
    if (part.endsWith("px")) {
      const num = parseInt(part);
      return {
        value: isNaN(num) ? 0 : Math.min(num, MAX_BORDER_RADIUS_PX),
        unit: "px",
      };
    } else if (part.endsWith("%")) {
      const num = parseInt(part);
      return {
        value: isNaN(num) ? 0 : Math.min(num, MAX_BORDER_RADIUS_PERCENT),
        unit: "%",
      };
    }
    return { value: 0, unit: "px" };
  };

  // Hàm xử lý thay đổi border-radius thủ công
  const handleCustomBorderRadiusChange = (
    corner: BorderRadiusCorner,
    value: string,
    unit: "px" | "%",
  ) => {
    let numericValue = parseInt(value);
    if (isNaN(numericValue) || numericValue < 0) numericValue = 0;

    if (unit === "px") {
      numericValue = Math.min(numericValue, MAX_BORDER_RADIUS_PX);
    } else if (unit === "%") {
      numericValue = Math.min(numericValue, MAX_BORDER_RADIUS_PERCENT);
    }

    const newBorderRadius = {
      ...borderRadiusState,
      [corner]: { value: numericValue, unit },
    };
    setBorderRadiusState(newBorderRadius);
    updatePartialData({ borderRadius: newBorderRadius });
  };

  return (
    <div className="space-y-6">
      {/* Màu nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Nền:
        </label>
        <input
          type="color"
          name="backgroundColor"
          value={backgroundColor || "#ffffff"}
          onChange={(e) => {
            debouncedEditBackgroundColor(e.target.value);
          }}
          className="mt-1 block w-full h-10 p-0 border-0 rounded-md"
        />
      </div>

      {/* Độ Trong Suốt Nền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Trong Suốt Nền (%):
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={(backgroundOpacity || 0) * 100}
          onChange={(e) => {
            let newOpacity = parseInt(e.target.value);
            if (isNaN(newOpacity)) newOpacity = 100;
            newOpacity = Math.min(Math.max(newOpacity, 0), 100);
            debouncedEditBackgroundOpacity(newOpacity / 100);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Bật/Tắt Hover */}
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          name="hoverEnabled"
          checked={hoverEnabled}
          onChange={(e) => {
            debouncedToggleHover(e.target.checked);
          }}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
        />
        <label
          htmlFor="hoverEnabled"
          className="block text-sm font-medium text-gray-700"
        >
          Bật Hover
        </label>
      </div>

      {/* Màu hover */}
      {hoverEnabled && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Màu Hover:
            </label>
            <input
              type="color"
              name="hoverColor"
              value={hoverColor || "#ffffff"}
              onChange={(e) => {
                debouncedEditHoverColor(e.target.value);
              }}
              className="mt-1 block w-full h-10 p-0 border-0 rounded-md"
            />
          </div>

          {/* Độ Trong Suốt Hover */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Độ Trong Suốt Hover (%):
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={(hoverOpacity || 0) * 100}
              onChange={(e) => {
                let newOpacity = parseInt(e.target.value);
                if (isNaN(newOpacity)) newOpacity = 100;
                newOpacity = Math.min(Math.max(newOpacity, 0), 100);
                debouncedEditHoverOpacity(newOpacity / 100);
              }}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </>
      )}

      {/* Màu Viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Viền:
        </label>
        <input
          type="color"
          name="borderColor"
          value={borderColor || "#000000"}
          onChange={(e) => {
            debouncedEditBorderColor(e.target.value);
          }}
          className="mt-1 block w-full h-10 p-0 border-0 rounded-md"
        />
      </div>

      {/* Độ Dày Viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Dày Viền (px):
        </label>
        <input
          type="number"
          min="0"
          max="20"
          value={borderWidth || 0}
          onChange={(e) => {
            const newWidth = parseInt(e.target.value);
            // Cập nhật ngay lập tức mà không sử dụng debounce
            updatePartialData({ borderWidth: isNaN(newWidth) ? 0 : newWidth });
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Border Radius */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Bo Góc:
        </label>
        <div className="mt-2">
          {/* Lựa chọn nhanh */}
          <select
            name="borderRadiusPreset"
            value={selectedBorderRadiusPreset}
            onChange={(e) => handlePresetSelect(e.target.value)}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="custom">Tùy chỉnh</option>
            {borderRadiusPresets.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>

          {/* Nhập thủ công */}
          {selectedBorderRadiusPreset === "custom" && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              {/* Góc trên bên trái */}
              <div>
                <label className="block text-xs text-gray-600">
                  Trên trái:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="topLeftValue"
                    value={borderRadiusState.topLeft.value}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "topLeft",
                        e.target.value,
                        borderRadiusState.topLeft.unit,
                      )
                    }
                    className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    min={0}
                  />
                  <select
                    value={borderRadiusState.topLeft.unit}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "topLeft",
                        String(borderRadiusState.topLeft.value),
                        e.target.value as "px" | "%",
                      )
                    }
                    className="block w-16 border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="px">px</option>
                    <option value="%">%</option>
                  </select>
                </div>
              </div>

              {/* Góc trên bên phải */}
              <div>
                <label className="block text-xs text-gray-600">
                  Trên phải:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="topRightValue"
                    value={borderRadiusState.topRight.value}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "topRight",
                        e.target.value,
                        borderRadiusState.topRight.unit,
                      )
                    }
                    className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    min={0}
                  />
                  <select
                    value={borderRadiusState.topRight.unit}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "topRight",
                        String(borderRadiusState.topRight.value),
                        e.target.value as "px" | "%",
                      )
                    }
                    className="block w-16 border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="px">px</option>
                    <option value="%">%</option>
                  </select>
                </div>
              </div>

              {/* Góc dưới bên phải */}
              <div>
                <label className="block text-xs text-gray-600">
                  Dưới phải:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="bottomRightValue"
                    value={borderRadiusState.bottomRight.value}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "bottomRight",
                        e.target.value,
                        borderRadiusState.bottomRight.unit,
                      )
                    }
                    className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    min={0}
                  />
                  <select
                    value={borderRadiusState.bottomRight.unit}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "bottomRight",
                        String(borderRadiusState.bottomRight.value),
                        e.target.value as "px" | "%",
                      )
                    }
                    className="block w-16 border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="px">px</option>
                    <option value="%">%</option>
                  </select>
                </div>
              </div>

              {/* Góc dưới bên trái */}
              <div>
                <label className="block text-xs text-gray-600">
                  Dưới trái:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="bottomLeftValue"
                    value={borderRadiusState.bottomLeft.value}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "bottomLeft",
                        e.target.value,
                        borderRadiusState.bottomLeft.unit,
                      )
                    }
                    className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    min={0}
                  />
                  <select
                    value={borderRadiusState.bottomLeft.unit}
                    onChange={(e) =>
                      handleCustomBorderRadiusChange(
                        "bottomLeft",
                        String(borderRadiusState.bottomLeft.value),
                        e.target.value as "px" | "%",
                      )
                    }
                    className="block w-16 border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="px">px</option>
                    <option value="%">%</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chiều Rộng */}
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
                setIsWidthAuto(true);
              } else {
                handleWidthChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
                setIsWidthAuto(false);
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
            value={isWidthAuto ? "" : (customWidth as number) || 100}
            onChange={(e) => {
              handleWidthChange(e.target.value);
            }}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isWidthAuto}
            min={1}
          />
        </div>
      </div>

      {/* Chiều Cao */}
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
                setIsHeightAuto(true);
              } else {
                handleHeightChange(100); // Giá trị mặc định khi bỏ chọn "Tự động"
                setIsHeightAuto(false);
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
            value={isHeightAuto ? "" : (customHeight as number) || 100}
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

export default ShapeEditor;
