// components/ImageRotatorEditor.tsx

import React, { useCallback, useEffect, useState } from "react";
import { EditorComponentProps } from "@/types/editor";
import { ImageRotatorType, ImageType } from "@/types/layout";
import debounce from "lodash/debounce";
import PopupSelectMedia from "@/ui/Editor/Modal/PopupSelectMedia";
import { getTempMediaUrlFromKey } from "@/actions/mediaActions";
import Image from "next/image";
import { FaImage } from "react-icons/fa";

const ImageRotatorEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
}) => {
  const {
    images = [],
    interval = 2,
    transitionEffect = "fade",
    transitionDuration = 1,
    xDistance = 50,
    yDistance = 50,
    loop = true,
  } = data as ImageRotatorType;

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(
    null,
  );
  const [imageUrlsMap, setImageUrlsMap] = useState<Map<string, string>>(
    new Map(),
  );

  // Debounced function for color updates (200ms delay)
  const debounceColorUpdate = useCallback(
    debounce((index: number, property: keyof ImageType, value: string) => {
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        [property]: value,
      };
      updateData({ images: updatedImages });
    }, 200),
    [images, updateData],
  );

  // Immediate update function for non-color properties
  const handleImmediateChange = (
    property: keyof ImageRotatorType | keyof ImageType,
    value: string | number | boolean,
    index?: number,
  ) => {
    if (index !== undefined) {
      // Update image property
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        [property]: value,
      };
      updateData({ images: updatedImages });
    } else {
      // Update global property
      updateData({ [property]: value });
    }
  };

  // Hàm xử lý thay đổi thời gian hiển thị
  const handleIntervalChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseFloat(value) : value;
    handleImmediateChange("interval", isNaN(numericValue) ? 2 : numericValue);
  };

  // Hàm xử lý thay đổi thời gian hiệu ứng chuyển đổi
  const handleTransitionDurationChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseFloat(value) : value;
    handleImmediateChange(
      "transitionDuration",
      isNaN(numericValue) ? 1 : numericValue,
    );
  };

  // Hàm xử lý thay đổi khoảng cách X
  const handleXDistanceChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    handleImmediateChange("xDistance", isNaN(numericValue) ? 50 : numericValue);
  };

  // Hàm xử lý thay đổi khoảng cách Y
  const handleYDistanceChange = (value: string | number) => {
    const numericValue = typeof value === "string" ? parseInt(value) : value;
    handleImmediateChange("yDistance", isNaN(numericValue) ? 50 : numericValue);
  };

  // Hàm xử lý thay đổi hiệu ứng chuyển đổi
  const handleTransitionEffectChange = (value: string) => {
    handleImmediateChange(
      "transitionEffect",
      value as
        | "none"
        | "fade"
        | "slide-up"
        | "slide-down"
        | "slide-left"
        | "slide-right",
    );
  };

  // Hàm xử lý thay đổi thuộc tính loop
  const handleLoopChange = (checked: boolean) => {
    handleImmediateChange("loop", checked);
  };

  // Hàm mở popup chọn media
  const handleOpenPopup = (index: number | null = null) => {
    setEditingImageIndex(index);
    setIsPopupOpen(true);
  };

  // Hàm đóng popup chọn media
  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setEditingImageIndex(null);
  };

  // Hàm xử lý khi chọn một hình ảnh
  const handleSelectFile = async (
    selectedValue: string,
    isHashName: boolean,
  ) => {
    if (editingImageIndex !== null && editingImageIndex < images.length) {
      // Thay thế ảnh cũ
      const updatedImages = [...images];
      updatedImages[editingImageIndex] = {
        ...updatedImages[editingImageIndex],
        src: isHashName ? undefined : selectedValue,
        hashName: isHashName ? selectedValue : undefined,
      };
      updateData({ images: updatedImages });
    } else {
      // Thêm ảnh mới
      const newImage: ImageType = {
        src: isHashName ? undefined : selectedValue,
        hashName: isHashName ? selectedValue : undefined,
        alt: `Hình ảnh ${images.length + 1}`,
        objectFit: "cover",
        customWidth: "auto",
        customHeight: "auto",
        borderColor: "#000000",
        borderThickness: 0,
        priority: false,
        borderRadius: 0,
        hoverBackgroundColor: "#ffffff",
        backgroundColor: "transparent",
      };
      updateData({
        images: [...images, newImage],
      });
    }

    setIsPopupOpen(false);
    setEditingImageIndex(null);
  };

  // Hàm xóa hình ảnh
  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    updateData({ images: newImages });
  };

  // Hàm xử lý thay đổi thuộc tính của từng hình ảnh
  const handleImageChange = (
    index: number,
    property: keyof ImageType,
    value: string | number | boolean,
  ) => {
    if (
      property === "borderColor" ||
      property === "backgroundColor" ||
      property === "hoverBackgroundColor"
    ) {
      // Sử dụng debounce cho các thuộc tính màu
      debounceColorUpdate(index, property, value as string);
    } else {
      // Cập nhật ngay lập tức cho các thuộc tính khác
      handleImmediateChange(property, value, index);
    }
  };

  // useEffect để lấy URL từ hashName và lưu vào bản đồ
  useEffect(() => {
    const fetchImageUrls = async () => {
      const newImageUrlsMap = new Map<string, string>();

      for (const item of images) {
        if (item.hashName && !newImageUrlsMap.has(item.hashName)) {
          try {
            const imageUrl = await getTempMediaUrlFromKey(item.hashName);
            newImageUrlsMap.set(item.hashName, imageUrl);
          } catch (error) {
            console.error("Lỗi khi lấy URL từ hashName:", error);
          }
        }
      }

      // Kiểm tra nếu bản đồ mới khác bản đồ hiện tại trước khi cập nhật
      let hasChanged = false;
      if (newImageUrlsMap.size !== imageUrlsMap.size) {
        hasChanged = true;
      } else {
        for (const [key, value] of newImageUrlsMap) {
          if (imageUrlsMap.get(key) !== value) {
            hasChanged = true;
            break;
          }
        }
      }

      if (hasChanged) {
        setImageUrlsMap(newImageUrlsMap);
      }
    };

    fetchImageUrls();
  }, [images]); // Chỉ phụ thuộc vào `images`

  return (
    <div className="space-y-4">
      {/* Phần cấu hình (Config) lên trên cùng */}
      <div className="space-y-4">
        {/* Thời gian hiển thị (giây) */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Thời gian hiển thị mỗi hình ảnh (giây):
          </label>
          <input
            type="number"
            step="0.1"
            value={interval}
            onChange={(e) => handleIntervalChange(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
            min={0.1}
          />
        </div>

        {/* Thời gian hiệu ứng chuyển đổi (giây) */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Thời gian hiệu ứng chuyển đổi (giây):
          </label>
          <input
            type="number"
            step="0.1"
            value={transitionDuration}
            onChange={(e) => handleTransitionDurationChange(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
            min={0.1}
          />
        </div>

        {/* Khoảng cách X */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Khoảng cách X (px):
          </label>
          <input
            type="number"
            step="1"
            value={xDistance}
            onChange={(e) => handleXDistanceChange(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
            min={0}
          />
        </div>

        {/* Khoảng cách Y */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Khoảng cách Y (px):
          </label>
          <input
            type="number"
            step="1"
            value={yDistance}
            onChange={(e) => handleYDistanceChange(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
            min={0}
          />
        </div>

        {/* Hiệu ứng chuyển đổi */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Hiệu ứng chuyển đổi:
          </label>
          <select
            value={transitionEffect}
            onChange={(e) => handleTransitionEffectChange(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none"
          >
            <option value="none">Không</option>
            <option value="fade">Chuyển mờ (Fade)</option>
            <option value="slide-up">Trượt lên</option>
            <option value="slide-down">Trượt xuống</option>
            <option value="slide-left">Trượt sang trái</option>
            <option value="slide-right">Trượt sang phải</option>
          </select>
        </div>

        {/* Lặp vô hạn */}
        <div className="flex items-center space-x-2 mt-2">
          <label className="text-sm font-medium text-gray-700">
            Lặp vô hạn:
          </label>
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => handleLoopChange(e.target.checked)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Danh sách hình ảnh nằm phía dưới */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh sách hình ảnh:
        </label>
        {images && images.length > 0 ? (
          images.map((img, idx) => {
            const imageUrl = img.hashName
              ? imageUrlsMap.get(img.hashName)
              : img.src;
            return (
              <div
                key={idx}
                className="mt-4 p-4 border border-gray-300 rounded-md bg-gray-50"
              >
                {/* Hiển thị ảnh */}
                <div className="mb-4">
                  {imageUrl ? (
                    <div
                      className="relative w-full h-48 mb-4 border rounded-md overflow-hidden cursor-pointer"
                      onClick={() => handleOpenPopup(idx)}
                    >
                      <Image
                        src={imageUrl}
                        alt={img.alt || `Hình ảnh ${idx + 1}`}
                        fill
                        style={{ objectFit: img.objectFit || "cover" }}
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    // Skeleton trong khi chờ ảnh được tải
                    <div
                      className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 mb-4 rounded-md cursor-pointer"
                      onClick={() => handleOpenPopup(idx)}
                    >
                      <FaImage className="text-4xl" />
                    </div>
                  )}
                  <button
                    onClick={() => removeImage(idx)}
                    className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Xóa Ảnh
                  </button>
                </div>

                {/* Alternative Text */}
                <div className="mb-4">
                  <label
                    htmlFor={`alt-${idx}`}
                    className="block text-sm font-medium text-gray-700"
                  >
                    Văn bản thay thế
                  </label>
                  <input
                    type="text"
                    id={`alt-${idx}`}
                    name={`alt-${idx}`}
                    value={img.alt ?? ""}
                    onChange={(e) =>
                      handleImageChange(idx, "alt", e.target.value)
                    }
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={300}
                  />
                </div>

                {/* Object Fit */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Cách Hiển Thị (Object Fit):
                  </label>
                  <select
                    name={`objectFit-${idx}`}
                    value={img.objectFit || "cover"}
                    onChange={(e) =>
                      handleImageChange(idx, "objectFit", e.target.value)
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="fill">Lấp đầy (Fill)</option>
                    <option value="contain">Chứa (Contain)</option>
                    <option value="cover">Phủ kín (Cover)</option>
                    <option value="none">Không (None)</option>
                    <option value="scale-down">Thu nhỏ (Scale Down)</option>
                  </select>
                </div>

                {/* Chỉnh sửa Bo Tròn */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Bo Góc (px):
                  </label>
                  <input
                    type="number"
                    name={`borderRadius-${idx}`}
                    value={img.borderRadius || 0}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      handleImageChange(
                        idx,
                        "borderRadius",
                        isNaN(value) ? 0 : value,
                      );
                    }}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min={0}
                    placeholder="Nhập bo góc..."
                  />
                </div>

                {/* Chỉnh sửa Bo Viền */}
                <div className="mb-4 flex items-center space-x-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Màu Bo Viền:
                    </label>
                    <input
                      type="color"
                      name={`borderColor-${idx}`}
                      value={img.borderColor || "#000000"}
                      onChange={(e) =>
                        handleImageChange(idx, "borderColor", e.target.value)
                      }
                      className="mt-1 block w-full h-10 p-0 border-0"
                    />
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">
                      Độ Dày Bo Viền (px):
                    </label>
                    <input
                      type="number"
                      name={`borderThickness-${idx}`}
                      value={img.borderThickness || 0}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        handleImageChange(
                          idx,
                          "borderThickness",
                          isNaN(value) ? 0 : value,
                        );
                      }}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      min={0}
                      placeholder="Nhập độ dày bo viền..."
                    />
                  </div>
                </div>

                {/* Chỉnh sửa Priority */}
                <div className="mb-4 flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`priority-${idx}`}
                    checked={img.priority || false}
                    onChange={(e) =>
                      handleImageChange(idx, "priority", e.target.checked)
                    }
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <label
                    htmlFor={`priority-${idx}`}
                    className="text-sm text-gray-700"
                  >
                    Ưu Tiên (Priority)
                  </label>
                </div>
              </div>
            );
          })
        ) : (
          <div className="mt-4 p-4 border border-gray-300 rounded-md bg-gray-50">
            <div
              className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 mb-4 rounded-md cursor-pointer"
              onClick={() => handleOpenPopup(null)}
            >
              <FaImage className="text-4xl" />
            </div>
            <button
              onClick={() => handleOpenPopup(null)}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Thêm Ảnh
            </button>
          </div>
        )}
      </div>

      {/* Nút thêm ảnh nếu đã có hình ảnh */}
      {images && images.length > 0 && (
        <button
          type="button"
          onClick={() => handleOpenPopup(null)}
          className="mt-4 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
        >
          Thêm Hình Ảnh
        </button>
      )}

      {/* PopupSelectMedia Component */}
      <PopupSelectMedia
        isOpen={isPopupOpen}
        onClose={handleClosePopup}
        mediaType="image" // Chọn loại media là hình ảnh
        onSelect={(selectedValue, isHashName) =>
          handleSelectFile(selectedValue, isHashName)
        }
      />
    </div>
  );
};

export default ImageRotatorEditor;
