import React, { useState, ChangeEvent } from "react";
import Image from "next/image";
import { MediaType, MyMediaType } from "@/types/media";
import { useMessageStore } from "@/stores/useMessageStore";
import { getMediaClient, updateFilePublicStatus } from "@/actions/mediaActions";
import { deleteMedia, updateMediaInfo } from "@/actions/uploadActions";
import { useUserContext } from "@/contexts/UserContext";
import { encryptData } from "@/utils/rsaClientUtils";
import { decryptHook } from "@/utils/clientEncryption";
import { useStorageStore } from "@/stores/useStorageStore";
import { usePageStore } from "@/stores/usePageStore";
import useProjectSettingsStore from "@/stores/useProjectSettingsStore";

interface EditMediaPopupProps {
  media: MediaType;
  onClose: () => void;
}

const EditMediaPopup: React.FC<EditMediaPopupProps> = ({ media, onClose }) => {
  const [editData, setEditData] = useState<{
    name: string;
    alternativeText: string;
    caption: string;
    isPublic: boolean;
  }>({
    name: media.name || "",
    alternativeText: media.alternativeText || "",
    caption: media.caption || "",
    isPublic: media.isPublic, // Thêm trường này
  });

  const { publicKey } = useUserContext();

  const setMessage = useMessageStore((state) => state.setMessage);
  const setProjectMediaStore = useStorageStore(
    (state) => state.setProjectMedia,
  );

  const setPageThumbnailUrl = usePageStore(
    (state) => state.setPageThumbnailUrl,
  );
  const pageThumbnailUrl = usePageStore((state) => state.pageThumbnailUrl);
  const iconUrl = useProjectSettingsStore((state) => state.iconUrl);
  const setIconUrl = useProjectSettingsStore((state) => state.setIconUrl);

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox" && e.target instanceof HTMLInputElement) {
      const { checked } = e.target;
      setEditData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setEditData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleUpdateMedia = async () => {
    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: `Đang cập nhật thông tin...`,
        severity: "info",
      });

      const data = encryptData(publicKey, {
        name: editData.name,
        alternativeText: editData.alternativeText,
        caption: editData.caption,
      });

      await updateMediaInfo(media.id, data);

      await updateFilePublicStatus(media, editData.isPublic);

      const mediaEncoded = await getMediaClient();
      const newMyMedia = JSON.parse(
        decryptHook(mediaEncoded, "my_media_client"),
      ) as MyMediaType;
      setProjectMediaStore(newMyMedia);

      setMessage({
        message: `Cập nhật đa phương tiện thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });

      onClose();
    } catch (error: unknown) {
      setMessage({
        message: `${error ? error : "Có lỗi xảy ra khi cập nhật. Vui lòng thử lại sau!"}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  const handleDeleteMedia = async () => {
    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: `Đang xóa đa phương tiện...`,
        severity: "info",
      });

      await deleteMedia(media.id);

      const { thumbnailUrl, avatarUrl } = pageThumbnailUrl;

      // Remove project icon store.
      if (iconUrl && iconUrl.includes(media.hashName)) {
        setIconUrl("");
      }

      // Remove page thumbnail store.
      if (
        thumbnailUrl.includes(media.hashName) ||
        avatarUrl.includes(media.hashName)
      ) {
        setPageThumbnailUrl({
          thumbnailUrl: thumbnailUrl.includes(media.hashName)
            ? ""
            : thumbnailUrl,
          avatarUrl: thumbnailUrl.includes(media.hashName) ? "" : avatarUrl,
        });
      }

      const mediaEncoded = await getMediaClient();
      const newMyMedia = JSON.parse(
        decryptHook(mediaEncoded, "my_media_client"),
      ) as MyMediaType;
      setProjectMediaStore(newMyMedia);

      setMessage({
        message: `Xóa đa phương tiện thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });

      onClose();
    } catch (error: unknown) {
      setMessage({
        message: `${error ? error : "Có lỗi xảy ra khi xóa. Vui lòng thử lại sau!"}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg w-full max-w-lg p-6 relative flex flex-col h-5/6">
        {/* Header của Popup - Cố định */}
        <div className="flex justify-between items-center mb-4 flex-none">
          <h3 className="text-xl font-semibold text-gray-800">
            Chỉnh sửa đa phương tiện
          </h3>
        </div>

        {/* Nội dung Popup - Có thể cuộn */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col space-y-3 p-6">
            {/* Hiển thị hình ảnh, video hoặc audio */}
            <div className="flex justify-center">
              {media.type.startsWith("image/") ? (
                <Image
                  src={media.thumbnail ?? media.url}
                  alt={media.alternativeText || media.name}
                  width={120}
                  height={120}
                  className="object-cover rounded-md"
                  style={{
                    objectFit: "cover",
                    width: "auto",
                    height: "120px",
                  }}
                />
              ) : media.type.startsWith("video/") ? (
                <video
                  controls
                  className="w-full h-48 object-cover rounded-md"
                  src={media.url}
                >
                  Your browser does not support the video tag.
                </video>
              ) : media.type.startsWith("audio/") ? (
                <audio controls className="w-full">
                  <source src={media.url} type={media.type} />
                  Your browser does not support the audio element.
                </audio>
              ) : null}
            </div>

            {/* Form chỉnh sửa */}
            <div className="space-y-3">
              {/* Filename */}
              <div>
                <label htmlFor="name" className="block text-gray-700">
                  Tên tệp
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={editData.name}
                  onChange={handleEditChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  maxLength={200}
                />
              </div>

              {/* Alternative Text */}
              <div>
                <label
                  htmlFor="alternativeText"
                  className="block text-gray-700"
                >
                  Văn bản thay thế
                </label>
                <input
                  type="text"
                  id="alternativeText"
                  name="alternativeText"
                  value={editData.alternativeText}
                  onChange={handleEditChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  maxLength={300}
                />
              </div>

              {/* Caption */}
              <div>
                <label htmlFor="caption" className="block text-gray-700">
                  Chú thích
                </label>
                <textarea
                  id="caption"
                  name="caption"
                  value={editData.caption}
                  onChange={handleEditChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  maxLength={300}
                ></textarea>
              </div>

              {/* Toggle Công Khai */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublic"
                  name="isPublic"
                  checked={editData.isPublic}
                  onChange={handleEditChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isPublic" className="ml-2 block text-gray-700">
                  Công khai
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer của Popup - Cố định */}
        <div className="flex justify-end items-center space-x-3 flex-none">
          {/* Nút Đóng */}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Đóng
          </button>

          {/* Nút Cập Nhật */}
          <button
            onClick={handleUpdateMedia}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cập nhật
          </button>

          {/* Nút Xóa */}
          <button
            onClick={handleDeleteMedia}
            className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditMediaPopup;
