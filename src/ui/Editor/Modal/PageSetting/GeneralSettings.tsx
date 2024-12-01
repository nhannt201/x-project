import React, { ChangeEvent, useState } from "react";
import NextImage from "next/image";
import { PageSettings } from "@/types/settings";
import { usePageStore } from "@/stores/usePageStore";

interface GeneralSettingsProps {
  settings: PageSettings;
  setSettings: (v: Partial<PageSettings>) => void;
  customPathValid: boolean;
  customPathError: string;
  isCheckingPath: boolean;
  titleValid: boolean;
  titleError: string;
  setTempFile: React.Dispatch<
    React.SetStateAction<
      {
        file: File;
        type: "thumbnail" | "avatar";
      }[]
    >
  >;
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];

function GeneralSettings({
  settings,
  setSettings,
  customPathValid,
  customPathError,
  isCheckingPath,
  titleValid,
  titleError,
  setTempFile,
}: GeneralSettingsProps) {
  const { thumbnailUrl, avatarUrl } = usePageStore(
    (state) => state.pageThumbnailUrl,
  );

  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    thumbnailUrl || null,
  );
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    avatarUrl || null,
  );
  const [thumbnailError, setThumbnailError] = useState<string>("");
  const [avatarError, setAvatarError] = useState<string>("");

  const handleThumbnailSelect = (
    e: ChangeEvent<HTMLInputElement>,
    field: "thumbnail" | "avatar",
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        const errorMessage =
          "Loại tệp tin không được hỗ trợ. Vui lòng tải lên ảnh JPEG hoặc PNG.";
        if (field === "thumbnail") {
          setThumbnailError(errorMessage);
        } else {
          setAvatarError(errorMessage);
        }
        setTempFile([]);
        return;
      }

      if (file.size > 1024 * 1024) {
        const sizeErrorMessage =
          "Kích thước file vượt quá 1MB. Vui lòng chọn file nhỏ hơn.";

        if (field === "thumbnail") {
          setThumbnailError(sizeErrorMessage);
        } else {
          setAvatarError(sizeErrorMessage);
        }
        setTempFile([]);
        return;
      }

      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
      img.onload = () => {
        const { width, height } = img;
        URL.revokeObjectURL(objectUrl);
        const validDimensions =
          field === "thumbnail"
            ? width === 1200 && height === 630
            : width === 1200 && height === 1200;

        if (validDimensions) {
          setTempFile((prev) => [
            ...prev,
            {
              file,
              type: field,
            },
          ]);

          const reader = new FileReader();
          reader.onloadend = () => {
            if (field === "thumbnail") {
              setThumbnailPreview(reader.result as string);
              setThumbnailError("");
            } else {
              setAvatarPreview(reader.result as string);
              setAvatarError("");
            }
          };
          reader.readAsDataURL(file);
        } else {
          const dimensionError =
            field === "thumbnail"
              ? "Kích thước ảnh không hợp lệ. Vui lòng tải lên ảnh có kích thước 1200x630."
              : "Kích thước ảnh không hợp lệ. Vui lòng tải lên ảnh có kích thước 1200x1200.";

          if (field === "thumbnail") {
            setThumbnailError(dimensionError);
          } else {
            setAvatarError(dimensionError);
          }

          setTempFile([]);
        }
      };

      img.onerror = () => {
        const loadError =
          "Không thể tải ảnh. Vui lòng thử lại với một tệp tin hợp lệ.";

        if (field === "thumbnail") {
          setThumbnailError(loadError);
        } else {
          setAvatarError(loadError);
        }

        setTempFile([]);
        URL.revokeObjectURL(objectUrl);
      };
    }
  };

  return (
    <div className="p-6">
      {/* Các trường nhập liệu khác */}
      <div className="space-y-6">
        {/* Tiêu Đề Trang */}
        <div>
          <label
            htmlFor="pageTitle"
            className="block text-gray-700 font-medium"
          >
            Tiêu Đề Trang:
          </label>
          <input
            type="text"
            id="pageTitle"
            value={settings.title}
            onChange={(e) => setSettings({ title: e.target.value })}
            className={`mt-1 w-full px-4 py-2 border ${
              titleValid ? "border-gray-300" : "border-red-500"
            } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Tiêu Đề Trang"
          />
          {!titleValid && (
            <p className="text-sm text-red-500 mt-1">{titleError}</p>
          )}
        </div>

        {/* Mô Tả Trang */}
        <div>
          <label
            htmlFor="pageDescription"
            className="block text-gray-700 font-medium"
          >
            Mô Tả Trang:
          </label>
          <textarea
            id="pageDescription"
            value={settings.description}
            onChange={(e) => setSettings({ description: e.target.value })}
            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Mô Tả Trang"
          ></textarea>
        </div>

        {/* Từ Khóa Tìm Kiếm Trang */}
        <div>
          <label
            htmlFor="pageKeywords"
            className="block text-gray-700 font-medium"
          >
            Từ Khóa Tìm Kiếm Trang:
          </label>
          <input
            type="text"
            id="pageKeywords"
            value={settings.keywords || ""}
            onChange={(e) => setSettings({ keywords: e.target.value })}
            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Nhập từ khóa, ngăn cách bằng dấu phẩy"
          />
        </div>

        {/* Đường Dẫn Tùy Chỉnh */}
        <div>
          <label
            htmlFor="customPath"
            className="block text-gray-700 font-medium"
          >
            Đường Dẫn Tùy Chỉnh:
          </label>
          <input
            type="text"
            id="customPath"
            value={settings.path}
            onChange={(e) => setSettings({ path: e.target.value })}
            className={`mt-1 w-full px-4 py-2 border ${
              customPathValid ? "border-gray-300" : "border-red-500"
            } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Nhập đường dẫn tùy chỉnh, ví dụ: about-us hoặc products/item-1"
          />
          {isCheckingPath && (
            <p className="text-sm text-gray-500 mt-1">
              Đang kiểm tra đường dẫn...
            </p>
          )}
          {!isCheckingPath && customPathError && (
            <p className="text-sm text-red-500 mt-1">{customPathError}</p>
          )}
          {!isCheckingPath && customPathValid && settings.path && (
            <p className="text-sm text-gray-500 mt-1">
              Đường dẫn sẽ có dạng: <strong>/{settings.path}</strong>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ảnh Thu Nhỏ */}
          <div className="space-y-4">
            <label className="block text-gray-700 font-medium">
              Ảnh Thu Nhỏ (1200x630, dưới 1MB):
            </label>
            {thumbnailPreview && (
              <div className="w-48 h-24 relative border rounded-md overflow-hidden">
                {thumbnailPreview === thumbnailUrl ? (
                  <NextImage
                    src={thumbnailPreview}
                    alt="Ảnh Thu Nhỏ 1200x630"
                    width={250}
                    height={150}
                    unoptimized
                    onError={() => setThumbnailPreview(null)}
                  />
                ) : (
                  <NextImage
                    src={thumbnailPreview}
                    width={250}
                    height={150}
                    alt="Ảnh Thu Nhỏ 1200x630"
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                )}
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleThumbnailSelect(e, "thumbnail")}
              className="mt-2 block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
            />
            {thumbnailError && (
              <p className="text-sm text-red-500">{thumbnailError}</p>
            )}
          </div>

          {/* Ảnh Vuông */}
          <div className="space-y-4">
            <label className="block text-gray-700 font-medium">
              Ảnh Thu Nhỏ (1200x1200, dưới 1MB):
            </label>
            {avatarPreview && (
              <div className="w-24 h-24 relative border rounded-md overflow-hidden">
                {avatarPreview === avatarUrl ? (
                  <NextImage
                    src={avatarPreview}
                    alt="Ảnh Vuông 1200x1200"
                    width={150}
                    height={150}
                    unoptimized
                    onError={() => setAvatarPreview(null)}
                  />
                ) : (
                  <NextImage
                    src={avatarPreview}
                    alt="Ảnh Vuông 1200x1200"
                    className="w-full h-full object-cover"
                    width={150}
                    height={150}
                    unoptimized
                  />
                )}
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleThumbnailSelect(e, "avatar")}
              className="mt-2 block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-green-50 file:text-green-700
              hover:file:bg-green-100"
            />
            {avatarError && (
              <p className="text-sm text-red-500">{avatarError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GeneralSettings;
