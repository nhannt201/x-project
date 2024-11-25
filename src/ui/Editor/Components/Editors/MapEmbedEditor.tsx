// components/MapEmbedEditor.tsx
import React, { useCallback, useEffect, useState } from "react";
import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { MapEmbedType } from "@/types/layout";

const MapEmbedEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    query,
    zoom = "14",
    maptype = "roadmap",
    language = "vi",
    region = "VN",
    borderRadius = 0,
    borderThickness = 0,
    borderColor = "#000000",
    height = 400,
  } = data as MapEmbedType;

  const [inputValue, setInputValue] = useState<string>(query || "");
  const [error, setError] = useState<string | null>(null);
  const [mapHeight, setMapHeight] = useState<number>(height);

  // Hàm debounce để cập nhật dữ liệu
  const debounceUpdate = useCallback(
    debounce((newData: Partial<MapEmbedType>) => {
      updateData(newData);
    }, 300),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Hàm xác thực đầu vào
  const validateInput = (input: string): { isValid: boolean } => {
    const coordPattern = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/;
    if (coordPattern.test(input) || input.trim().length > 0) {
      return { isValid: true };
    }
    return { isValid: false };
  };

  // Xử lý khi người dùng thay đổi ô nhập liệu
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    const validation = validateInput(value);
    if (validation.isValid) {
      setError(null);
      debounceUpdate({ query: value });
    } else {
      setError(
        "Vui lòng nhập địa điểm hợp lệ hoặc tọa độ (ví dụ: Brooklyn Bridge, New York, NY hoặc 40.706086,-73.996864)",
      );
    }
  };

  // Hàm xử lý thay đổi chiều cao
  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setMapHeight(value);
      debounceUpdate({ height: value });
    }
  };

  // Các hàm xử lý thay đổi các thuộc tính khác với debounce
  const handleZoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d+$/.test(value) && parseInt(value) >= 1 && parseInt(value) <= 20) {
      debounceUpdate({ zoom: value });
    }
  };

  const handleMapTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    debounceUpdate({
      maptype: e.target.value as "roadmap" | "satellite",
    });
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debounceUpdate({ language: e.target.value });
  };

  const handleRegionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debounceUpdate({ region: e.target.value });
  };

  const handleBorderRadiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      debounceUpdate({ borderRadius: value });
    }
  };

  const handleBorderThicknessChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      debounceUpdate({ borderThickness: value });
    }
  };

  const handleBorderColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debounceUpdate({ borderColor: e.target.value });
  };

  return (
    <div className="space-y-4">
      {/* Nhập Địa điểm hoặc Tọa độ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nhập địa điểm hoặc tọa độ (ví dụ: Brooklyn Bridge, New York, NY hoặc
          40.706086,-73.996864)
        </label>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          className={`mt-1 block w-full border ${
            error ? "border-red-500" : "border-gray-300"
          } rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
          placeholder="Nhập địa điểm hoặc tọa độ..."
        />
        {error && <p className="text-red-500 mt-1 text-sm">{error}</p>}
      </div>

      {/* Chỉnh sửa Chiều cao */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều cao bản đồ (px):
        </label>
        <input
          type="number"
          name="height"
          value={mapHeight}
          onChange={handleHeightChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={100}
        />
      </div>

      {/* Chỉnh sửa Mức Zoom */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Mức Zoom (1-20):
        </label>
        <input
          type="number"
          name="zoom"
          value={zoom}
          onChange={handleZoomChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1}
          max={20}
        />
      </div>

      {/* Chỉnh sửa Loại Bản đồ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Loại Bản đồ:
        </label>
        <select
          name="mapType"
          value={maptype}
          onChange={handleMapTypeChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="roadmap">Bản đồ đường phố</option>
          <option value="satellite">Bản đồ vệ tinh</option>
        </select>
      </div>

      {/* Chỉnh sửa Ngôn ngữ */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Ngôn ngữ:
        </label>
        <input
          type="text"
          name="language"
          value={language}
          onChange={handleLanguageChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="vi"
        />
      </div>

      {/* Chỉnh sửa Khu vực */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khu vực:
        </label>
        <input
          type="text"
          name="region"
          value={region}
          onChange={handleRegionChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="VN"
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
          value={borderColor}
          onChange={handleBorderColorChange}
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
          value={borderThickness}
          onChange={handleBorderThicknessChange}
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
          value={borderRadius}
          onChange={handleBorderRadiusChange}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={0}
        />
      </div>
    </div>
  );
};

export default MapEmbedEditor;
