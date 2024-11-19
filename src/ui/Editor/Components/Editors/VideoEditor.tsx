import React, { useCallback, useEffect, useState } from "react";
import { VideoType } from "@/types/layout";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import PopupSelectMedia from "@/ui/Editor/Modal/PopupSelectMedia";

const VideoEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    customWidth,
    customHeight,
    borderRadius,
    borderThickness,
    borderColor,
    objectFit,
    controls,
    autoPlay,
    loop,
    muted,
    priority,
    alt,
  } = data as VideoType;

  const [isWidthAuto, setIsWidthAuto] = useState<boolean>(
    customWidth === "auto" || customWidth === undefined,
  );
  const [isHeightAuto, setIsHeightAuto] = useState<boolean>(
    customHeight === "auto" || customHeight === undefined,
  );

  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const debounceChange = useCallback(
    debounce((property: keyof VideoType, value: string | number | boolean) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceChange.cancel();
    };
  }, [debounceChange]);

  // Thiết lập các giá trị mặc định nếu các thuộc tính chưa được thiết lập
  useEffect(() => {
    const defaultProps: Partial<VideoType> = {};

    if (customWidth === undefined || customWidth === null) {
      defaultProps.customWidth = "auto";
      setIsWidthAuto(true);
    }
    if (customHeight === undefined || customHeight === null) {
      defaultProps.customHeight = "auto";
      setIsHeightAuto(true);
    }
    if (borderRadius === undefined || borderRadius === null) {
      defaultProps.borderRadius = 0;
    }
    if (borderThickness === undefined || borderThickness === null) {
      defaultProps.borderThickness = 0;
    }
    if (borderColor === undefined || borderColor === null) {
      defaultProps.borderColor = "transparent";
    }
    if (objectFit === undefined || objectFit === null) {
      defaultProps.objectFit = "cover";
    }
    if (controls === undefined || controls === null) {
      defaultProps.controls = true;
    }
    if (autoPlay === undefined || autoPlay === null) {
      defaultProps.autoPlay = false;
    }
    if (loop === undefined || loop === null) {
      defaultProps.loop = false;
    }
    if (muted === undefined || muted === null) {
      defaultProps.muted = false;
    }
    if (priority === undefined || priority === null) {
      defaultProps.priority = false;
    }

    // Cập nhật các thuộc tính mặc định nếu cần
    if (Object.keys(defaultProps).length > 0) {
      updateData(defaultProps);
    }
  }, [data, updateData]);

  // Hàm xử lý thay đổi chiều rộng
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

  // Hàm xử lý thay đổi chiều cao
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

  // Hàm xử lý thay đổi thuộc tính priority
  const handlePriorityChange = (checked: boolean) => {
    updateData({ priority: checked });
  };

  // Hàm xử lý thay đổi các thuộc tính boolean khác
  const handleBooleanChange = (property: keyof VideoType, checked: boolean) => {
    updateData({ [property]: checked });
  };

  const handleOpenPopup = () => {
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  const handleSelectFile = (selectedValue: string, isHashName: boolean) => {
    if (isHashName) {
      updateData({ hashName: selectedValue, src: undefined });
    } else {
      updateData({ src: selectedValue, hashName: undefined });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <button
          onClick={handleOpenPopup}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          Chọn video mới
        </button>
      </div>

      {/* Chỉnh sửa Object Fit */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Cách Hiển Thị (Object Fit):
        </label>
        <select
          name="objectFit"
          value={objectFit || "cover"}
          onChange={(e) => {
            debounceChange("objectFit", e.target.value);
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="fill">Lấp đầy (Fill)</option>
          <option value="contain">Chứa (Contain)</option>
          <option value="cover">Phủ kín (Cover)</option>
          <option value="none">Không (None)</option>
          <option value="scale-down">Thu nhỏ (Scale Down)</option>
        </select>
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
              debounceChange("borderRadius", value);
            } else {
              // Nếu người dùng xóa giá trị, đặt borderRadius về mặc định
              debounceChange("borderRadius", 0);
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
          placeholder="Nhập bo góc..."
        />
      </div>

      {/* Chỉnh sửa Bo Viền */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu Bo Viền:
        </label>
        <input
          type="color"
          name="borderColor"
          value={borderColor || "#000000"}
          onChange={(e) => {
            debounceChange("borderColor", e.target.value);
          }}
          className="mt-1 block w-full h-10 p-0 border-0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ Dày Bo Viền (px):
        </label>
        <input
          type="number"
          name="borderThickness"
          value={borderThickness || 0}
          onChange={(e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
              debounceChange("borderThickness", value);
            } else {
              // Nếu người dùng xóa giá trị, đặt borderThickness về mặc định
              debounceChange("borderThickness", 0);
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
          placeholder="Nhập độ dày bo viền..."
        />
      </div>

      {/* Alternative Text */}
      <div>
        <label htmlFor="alternativeText" className="block text-gray-700">
          Văn bản thay thế
        </label>
        <input
          type="text"
          id="alt"
          name="alt"
          value={alt ?? ""}
          onChange={(e) => {
            updateData({ alt: e.target.value });
          }}
          className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          maxLength={300}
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
                handleWidthChange(100); // Giá trị mặc định khi không tự động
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
            placeholder="Nhập chiều rộng (px)"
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
                handleHeightChange(100); // Giá trị mặc định khi không tự động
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
            placeholder="Nhập chiều cao (px)"
          />
        </div>
      </div>

      {/* Thuộc tính Controls */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiển thị Controls:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="controls"
            checked={controls || false}
            onChange={(e) => {
              handleBooleanChange("controls", e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="controls" className="text-sm text-gray-700">
            Hiển thị thanh điều khiển video
          </label>
        </div>
      </div>

      {/* Thuộc tính Auto Play */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Tự động Phát:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="autoPlay"
            checked={autoPlay || false}
            onChange={(e) => {
              handleBooleanChange("autoPlay", e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="autoPlay" className="text-sm text-gray-700">
            Tự động phát video khi tải
          </label>
        </div>
      </div>

      {/* Thuộc tính Loop */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Lặp Lại:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="loop"
            checked={loop || false}
            onChange={(e) => {
              handleBooleanChange("loop", e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="loop" className="text-sm text-gray-700">
            Lặp lại video khi kết thúc
          </label>
        </div>
      </div>

      {/* Thuộc tính Muted */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Tắt Tiếng:
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="muted"
            checked={muted || false}
            onChange={(e) => {
              handleBooleanChange("muted", e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="muted" className="text-sm text-gray-700">
            Tắt âm thanh video
          </label>
        </div>
      </div>

      {/* Thêm thuộc tính Priority */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Ưu Tiên (Priority):
        </label>
        <div className="mt-1 flex items-center space-x-2">
          <input
            type="checkbox"
            id="priority"
            checked={priority || false}
            onChange={(e) => {
              handlePriorityChange(e.target.checked);
            }}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="priority" className="text-sm text-gray-700">
            Đánh dấu video này là ưu tiên
          </label>
        </div>
        {/* Ghi chú về thuộc tính Priority */}
        <p className="mt-1 text-xs text-gray-500">
          <strong>Ưu Tiên:</strong> Đánh dấu video này là ưu tiên sẽ giúp video
          quan trọng tải nhanh hơn, cải thiện trải nghiệm người dùng.
        </p>
      </div>

      {/* PopupSelectMedia Component */}
      <PopupSelectMedia
        isOpen={isPopupOpen}
        onClose={handleClosePopup}
        mediaType="video" // Specify the desired media type here: "image" | "video" | "audio"
        onSelect={handleSelectFile}
      />
    </div>
  );
};

export default VideoEditor;
