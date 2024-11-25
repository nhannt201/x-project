import React, { useState, useEffect } from "react";
import { EditorComponentProps } from "@/types/editor";
import { SlideshowItem, SlideshowType, ObjectFitType } from "@/types/layout";
import { v4 as uuidv4 } from "uuid";
import debounce from "lodash/debounce";
import PopupSelectMedia from "@/ui/Editor/Modal/PopupSelectMedia";
import { getTempMediaUrlFromKey } from "@/app/actions/mediaActions";
import Image from "next/image";

interface PageOption {
  id: string;
  title: string;
  path: string;
}

const SlideshowEditor: React.FC<
  EditorComponentProps & { pageOptions: PageOption[] }
> = ({ data, updateData, pageOptions = [] }) => {
  const {
    showButtons = true,
    displayDuration = 3000,
    transitionEffect = "slide",
    slideshowItems = [],
  } = data as SlideshowType;

  const [localSlideshowItems, setLocalSlideshowItems] =
    useState<SlideshowItem[]>(slideshowItems);

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Tạo một bản đồ tạm để lưu các URL từ hashName
  const [imageUrlsMap, setImageUrlsMap] = useState<Map<string, string>>(
    new Map(),
  );

  // Cập nhật slideshowItems khi localSlideshowItems thay đổi
  useEffect(() => {
    updateData({ slideshowItems: localSlideshowItems });
  }, [localSlideshowItems]);

  const debounceUpdate = debounce(
    (property: keyof SlideshowType, value: unknown) => {
      updateData({ [property]: value });
    },
    200,
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Cập nhật ảnh trong slideshow
  const updateSlideshowItem = (
    id: string,
    updatedItem: Partial<SlideshowItem>,
  ) => {
    setLocalSlideshowItems(
      localSlideshowItems.map((item) =>
        item.id === id ? { ...item, ...updatedItem } : item,
      ),
    );
  };

  // Xóa ảnh khỏi slideshow
  const removeSlideshowItem = (id: string) => {
    setLocalSlideshowItems(
      localSlideshowItems.filter((item) => item.id !== id),
    );
  };

  // Mở popup chọn ảnh
  const handleOpenPopup = (itemId: string | null = null) => {
    setEditingItemId(itemId);
    setIsPopupOpen(true);
  };

  // Đóng popup chọn ảnh
  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  // Xử lý khi chọn ảnh từ popup
  const handleSelectFile = async (
    selectedValue: string,
    isHashName: boolean,
  ) => {
    if (editingItemId) {
      // Thay thế ảnh cũ
      updateSlideshowItem(editingItemId, {
        src: isHashName ? undefined : selectedValue,
        hashName: isHashName ? selectedValue : undefined,
      });
    } else {
      // Thêm ảnh mới
      const newItem: SlideshowItem = {
        id: uuidv4(),
        src: isHashName ? undefined : selectedValue,
        hashName: isHashName ? selectedValue : undefined,
        linkType: null,
        pageId: undefined,
        link: undefined,
        target: "_self",
        width: 720, // Giá trị mặc định
        height: 300, // Giá trị mặc định
        objectFit: "cover", // Giá trị mặc định
      };

      setLocalSlideshowItems([...localSlideshowItems, newItem]);
    }

    setIsPopupOpen(false);
    setEditingItemId(null);
  };

  // useEffect để lấy URL từ hashName và lưu vào bản đồ
  useEffect(() => {
    const fetchImageUrls = async () => {
      const newImageUrlsMap = new Map(imageUrlsMap);

      for (const item of localSlideshowItems) {
        if (item.hashName && !newImageUrlsMap.has(item.hashName)) {
          try {
            const imageUrl = await getTempMediaUrlFromKey(item.hashName);
            newImageUrlsMap.set(item.hashName, imageUrl);
          } catch (error) {
            console.error("Lỗi khi lấy URL từ hashName:", error);
          }
        }
      }

      setImageUrlsMap(newImageUrlsMap);
    };

    fetchImageUrls();
  }, [localSlideshowItems]);

  return (
    <div className="space-y-6 ">
      {/* Hiển thị/Ẩn nút Quay lại và Tiếp theo */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="showButtons"
          checked={showButtons}
          onChange={(e) => debounceUpdate("showButtons", e.target.checked)}
          className="h-4 w-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="showButtons" className="ml-2 block text-sm">
          Hiển thị nút Quay lại và Tiếp theo
        </label>
      </div>

      {/* Thời gian hiển thị mỗi ảnh */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thời gian hiển thị mỗi ảnh (ms):
        </label>
        <input
          type="number"
          value={displayDuration}
          onChange={(e) =>
            debounceUpdate("displayDuration", parseInt(e.target.value))
          }
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          min={1000}
        />
      </div>

      {/* Hiệu ứng chuyển tiếp */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng chuyển tiếp:
        </label>
        <select
          value={transitionEffect}
          onChange={(e) => debounceUpdate("transitionEffect", e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="slide">Lướt (Slide)</option>
          <option value="fade">Nổi dần (Fade)</option>
        </select>
      </div>

      {/* Quản lý các ảnh trong slideshow */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh sách ảnh:
        </label>
        {localSlideshowItems.map((item, index) => {
          const imageUrl = item.hashName
            ? imageUrlsMap.get(item.hashName)
            : item.src;
          return (
            <div
              key={item.id}
              className="mt-4 p-4 border border-gray-300 rounded-md bg-gray-50 pt-4"
            >
              {/* Hiển thị ảnh */}
              <div className="mb-4">
                {imageUrl ? (
                  <div
                    className=" bg-gray-200 flex items-center justify-center rounded cursor-pointer"
                    onClick={() => handleOpenPopup(item.id)}
                  >
                    <Image
                      src={imageUrl}
                      alt={`Ảnh ${index + 1}`}
                      className="object-cover"
                      width={400}
                      height={300}
                    />
                  </div>
                ) : (
                  // Skeleton trong khi chờ ảnh được tải
                  <div
                    className="w-full h-48 bg-gray-200 flex items-center justify-center rounded animate-pulse cursor-pointer"
                    onClick={() => handleOpenPopup(item.id)}
                  >
                    <div className="w-full h-full bg-gray-300 rounded"></div>
                  </div>
                )}
                <button
                  onClick={() => removeSlideshowItem(item.id)}
                  className="mt-2 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Xóa Ảnh
                </button>
              </div>

              {/* Tùy chọn liên kết cho ảnh */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Liên kết (tùy chọn):
                </label>
                <div className="mt-1 flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`linkType-none-${item.id}`}
                    name={`linkType-${item.id}`}
                    value="none"
                    checked={item.linkType === null}
                    onChange={() =>
                      updateSlideshowItem(item.id, {
                        linkType: null,
                        pageId: undefined,
                        link: undefined,
                      })
                    }
                    className="h-4 w-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor={`linkType-none-${item.id}`}
                    className="text-sm"
                  >
                    Không có liên kết
                  </label>
                </div>
                <div className="mt-1 flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`linkType-page-${item.id}`}
                    name={`linkType-${item.id}`}
                    value="page"
                    checked={item.linkType === "page"}
                    onChange={() =>
                      updateSlideshowItem(item.id, {
                        linkType: "page",
                        link: undefined,
                      })
                    }
                    className="h-4 w-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor={`linkType-page-${item.id}`}
                    className="text-sm"
                  >
                    Chọn trang
                  </label>
                  {item.linkType === "page" && (
                    <select
                      value={item.pageId || ""}
                      onChange={(e) =>
                        updateSlideshowItem(item.id, { pageId: e.target.value })
                      }
                      className="ml-2 block mt-1  w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="">-- Chọn trang --</option>
                      {pageOptions.map((page) => (
                        <option key={page.id} value={page.id}>
                          {page.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="mt-1 flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`linkType-custom-${item.id}`}
                    name={`linkType-${item.id}`}
                    value="custom"
                    checked={item.linkType === "custom"}
                    onChange={() =>
                      updateSlideshowItem(item.id, {
                        linkType: "custom",
                        pageId: undefined,
                      })
                    }
                    className="h-4 w-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor={`linkType-custom-${item.id}`}
                    className="text-sm"
                  >
                    URL tùy chỉnh
                  </label>
                  {item.linkType === "custom" && (
                    <input
                      type="text"
                      value={item.link || ""}
                      onChange={(e) =>
                        updateSlideshowItem(item.id, { link: e.target.value })
                      }
                      className="ml-2 mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="https://example.com"
                    />
                  )}
                </div>
              </div>

              {/* Chọn cách mở liên kết */}
              {item.linkType && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Mở liên kết trong:
                  </label>
                  <select
                    value={item.target || "_self"}
                    onChange={(e) =>
                      updateSlideshowItem(item.id, {
                        target: e.target.value as "_self" | "_blank",
                      })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="_self">Trang hiện tại</option>
                    <option value="_blank">Tab mới</option>
                  </select>
                </div>
              )}

              {/* Tùy chỉnh kích thước và object-fit */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Kích thước ảnh:
                </label>
                <div className="mt-1 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700">
                      Chiều rộng (px):
                    </label>
                    <input
                      type="number"
                      value={item.width || 800}
                      onChange={(e) =>
                        updateSlideshowItem(item.id, {
                          width: parseInt(e.target.value),
                        })
                      }
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      min={100}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700">
                      Chiều cao (px):
                    </label>
                    <input
                      type="number"
                      value={item.height || 600}
                      onChange={(e) =>
                        updateSlideshowItem(item.id, {
                          height: parseInt(e.target.value),
                        })
                      }
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      min={100}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Kiểu hiển thị ảnh:
                </label>
                <select
                  value={item.objectFit || "cover"}
                  onChange={(e) =>
                    updateSlideshowItem(item.id, {
                      objectFit: e.target.value as ObjectFitType,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="cover">Che phủ</option>
                  <option value="contain">Chứa</option>
                  <option value="fill">Lấp đầy</option>
                  <option value="scale-down">Thu nhỏ</option>
                  <option value="none">Không</option>
                </select>
              </div>
            </div>
          );
        })}

        {/* Nút thêm ảnh và chọn ảnh mới */}
        <div className="flex space-x-4 pt-4">
          <button
            onClick={() => handleOpenPopup()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Thêm Ảnh
          </button>
        </div>

        {/* Popup chọn ảnh */}
        <PopupSelectMedia
          isOpen={isPopupOpen}
          onClose={handleClosePopup}
          mediaType="image"
          onSelect={handleSelectFile}
        />
      </div>
    </div>
  );
};

export default SlideshowEditor;
