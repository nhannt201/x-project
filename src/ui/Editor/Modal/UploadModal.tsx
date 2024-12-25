import React, { useState, useEffect, DragEvent } from "react";
import { FiX } from "react-icons/fi";
import Image from "next/image";
import Tooltip from "@mui/material/Tooltip";
import { useMessageStore } from "@/stores/useMessageStore";
import {
  allowedExtensions,
  allowedFileTypes,
  MAX_FILE_SIZE_UPLOAD,
} from "@/utils/constant";
import { getMediaClient } from "@/actions/mediaActions";
import { decryptHook } from "@/utils/clientEncryption";
import { MyMediaType } from "@/types/media";
import { useStorageStore } from "@/stores/useStorageStore";
import { uploadMediaFiles } from "@/lib/uploadMedia";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalStorage: number;
  usedStorage: number;
}

const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  totalStorage,
  usedStorage,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const setMessage = useMessageStore((state) => state.setMessage);
  const setProjectMediaStore = useStorageStore(
    (state) => state.setProjectMedia,
  );
  const remainingStorage = totalStorage - usedStorage;
  const maxUploadSize =
    remainingStorage < MAX_FILE_SIZE_UPLOAD
      ? remainingStorage
      : MAX_FILE_SIZE_UPLOAD;

  const handleFileChange = async (files: FileList | File[] | null) => {
    if (selectedFiles.length >= 5) {
      setMessage({
        message: `Bạn chỉ có thể tải lên tối đa 5 tệp mỗi lần.`,
        severity: "warning",
        shown: true,
      });
      return;
    }

    if (files) {
      let filesArray: File[] = [];

      if (files instanceof FileList) {
        filesArray = Array.from(files);
      } else if (Array.isArray(files)) {
        filesArray = files;
      }

      if (filesArray.length + selectedFiles.length > 5) {
        const availableSlots = 5 - selectedFiles.length;
        setMessage({
          message: `Bạn chỉ có thể tải lên tối đa 5 tệp mỗi lần.`,
          severity: "warning",
          shown: true,
        });
        filesArray = filesArray.slice(0, availableSlots);
      }

      const validFiles = filesArray.filter((file) => {
        const fileTypeValid = allowedFileTypes.includes(file.type);
        const fileExtensionValid = allowedExtensions.some((ext) =>
          file.name.toLowerCase().endsWith(ext),
        );
        return fileTypeValid && fileExtensionValid;
      });

      if (validFiles.length !== filesArray.length) {
        setMessage({
          message: `Một số tệp không hợp lệ. Vui lòng chỉ tải lên các định dạng: ${allowedExtensions.join(
            ", ",
          )}`,
          severity: "warning",
          shown: true,
        });
      }

      const selectedFilesSize = selectedFiles.reduce(
        (acc, file) => acc + file.size,
        0,
      );

      const newFilesTotalSize = validFiles.reduce(
        (acc, file) => acc + file.size,
        0,
      );

      if (
        (selectedFilesSize + newFilesTotalSize) / (1000 * 1000) >
        remainingStorage
      ) {
        setMessage({
          message: `Tổng dung lượng tệp tải lên vượt quá dung lượng lưu trữ còn lại (${remainingStorage.toFixed(2)} MB).`,
          severity: "error",
          shown: true,
        });
        return;
      }

      const sizeValidFiles = validFiles.filter((file) => {
        const fileSizeMB = file.size / (1000 * 1000);
        return fileSizeMB <= maxUploadSize;
      });

      if (sizeValidFiles.length === 0) {
        setMessage({
          message: `Chỉ được tải lên tối đa ${maxUploadSize} MB mỗi tệp.`,
          severity: "warning",
          shown: true,
        });
        return;
      }

      setSelectedFiles((prev) => [...prev, ...sizeValidFiles]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (selectedFiles.length >= 5) {
      setMessage({
        message: `Bạn chỉ có thể tải lên tối đa 5 tệp mỗi lần.`,
        severity: "warning",
        shown: true,
      });
      return;
    }

    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileChange(files);
  };

  const handlePaste = (e: ClipboardEvent) => {
    const clipboardData = e.clipboardData;
    if (clipboardData) {
      const items = clipboardData.items;
      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === "file") {
          const file = item.getAsFile();
          if (file) {
            files.push(file);
          }
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        handleFileChange(files);
      }
    }
  };

  useEffect(() => {
    const onPaste = (e: Event) => {
      if (e instanceof ClipboardEvent) {
        handlePaste(e);
      }
    };

    if (isOpen) {
      window.addEventListener("paste", onPaste);
    } else {
      window.removeEventListener("paste", onPaste);
    }

    return () => {
      window.removeEventListener("paste", onPaste);
    };
  }, [isOpen, selectedFiles]);

  const getMediaPreview = (file: File) => {
    const mimeType = file.type;

    if (mimeType.startsWith("image/")) {
      return (
        <Image
          src={URL.createObjectURL(file)}
          alt={file.name}
          width={40}
          height={40}
          className="object-cover rounded-md"
        />
      );
    } else if (mimeType.startsWith("audio/")) {
      return (
        <audio controls className="w-full">
          <source src={URL.createObjectURL(file)} type={mimeType} />
          Your browser does not support the audio element.
        </audio>
      );
    } else if (mimeType.startsWith("video/")) {
      return (
        <video controls className="w-full h-24 object-cover rounded-md">
          <source src={URL.createObjectURL(file)} type={mimeType} />
          Your browser does not support the video element.
        </video>
      );
    } else {
      return (
        <div className="w-10 h-10 flex items-center justify-center bg-gray-200 rounded-md">
          <span className="text-gray-700 text-sm">N/A</span>
        </div>
      );
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setMessage({
        message: `Vui lòng chọn ít nhất một tệp để tải lên.`,
        severity: "warning",
        shown: true,
      });
      return;
    }

    if (selectedFiles.length > 5) {
      setMessage({
        message: `Bạn chỉ có thể tải lên tối đa 5 tệp mỗi lần.`,
        severity: "warning",
        shown: true,
      });
      return;
    }

    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: `Đang tải lên ${selectedFiles.length} tệp tin mới. Vui lòng chờ trong giây lát...`,
      });

      await uploadMediaFiles(selectedFiles);

      const mediaEncoded = await getMediaClient();
      const newMyMedia = JSON.parse(
        decryptHook(mediaEncoded, "my_media_client"),
      ) as MyMediaType;
      setProjectMediaStore(newMyMedia);

      setMessage({
        message: `${selectedFiles.length} tệp mới đã tải lên thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });
      onClose();
    } catch (error: unknown) {
      setMessage({
        message: `${(error as Error).message || "Có lỗi xảy ra khi tải lên."}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  return isOpen ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div
        className={`bg-white rounded-lg w-full max-w-3xl p-6 relative flex flex-col ${
          selectedFiles.length === 0 ? "h-2/4" : "h-[90vh]"
        }`}
      >
        {/* Header của Modal - Cố định */}
        <div className="flex justify-between items-center mb-4 flex-none">
          <h3 className="text-xl font-semibold text-gray-800">
            Tải lên đa phương tiện
          </h3>
        </div>

        {/* Nội dung Modal - Có thể cuộn */}
        <div className="flex-1 overflow-y-auto">
          <div
            className={`w-full mb-6 p-4 border-2 ${
              isDragging
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 bg-gray-50"
            } rounded-md text-center cursor-pointer transition-colors duration-300`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("fileInput")?.click()}
          >
            <input
              type="file"
              id="fileInput"
              multiple
              accept={allowedExtensions.join(", ")}
              onChange={(e) => handleFileChange(e.target.files)}
              className="hidden"
            />
            <p className="text-gray-600">
              Kéo thả tệp vào đây hoặc nhấp để chọn tệp
            </p>

            <p className="text-gray-500 text-sm mt-2">
              Tối đa 5 tệp mỗi lần. Tối đa {MAX_FILE_SIZE_UPLOAD}MB/tệp.
            </p>
            <p className="text-gray-500 text-sm mt-2">
              {allowedExtensions.join(", ")}
            </p>
          </div>

          {/* Danh sách tệp đã chọn và cần tải lên */}
          {selectedFiles.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-medium text-gray-700">
                Thông tin các tệp đã chọn:
              </h4>
              <ul className="mt-4 space-y-4 max-h-60 overflow-y-auto">
                {selectedFiles.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="p-4 border border-gray-300 rounded-md bg-gray-50 relative"
                  >
                    {/* Nút xóa tệp */}
                    <button
                      onClick={() =>
                        setSelectedFiles((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                      className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
                    >
                      <FiX size={20} />
                    </button>

                    {/* Preview tệp */}
                    <div className="flex items-center space-x-4">
                      <div className="w-40">{getMediaPreview(file)}</div>
                      <div className="flex-1">
                        <p className="text-gray-800 font-medium">{file.name}</p>
                        <p className="text-gray-600 text-sm">
                          {(file.size / (1000 * 1000)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Hiển thị dung lượng với Progress Bar và Tooltip */}
          <div className="mb-6">
            <Tooltip
              title={
                <>
                  <div>
                    <strong>Dung lượng đã sử dụng:</strong>{" "}
                    {usedStorage.toFixed(2)} MB / {totalStorage} MB
                  </div>
                  <div>
                    <strong>Dung lượng còn lại:</strong>{" "}
                    {(totalStorage - usedStorage).toFixed(2)} MB
                  </div>
                </>
              }
              arrow
              placement="top"
            >
              <div className="w-full">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    Dung lượng sử dụng
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    {((usedStorage / totalStorage) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`${
                      (usedStorage / totalStorage) * 100 > 95
                        ? "bg-red-600"
                        : (usedStorage / totalStorage) * 100 > 80
                          ? "bg-orange-400"
                          : "bg-blue-600"
                    } h-4 rounded-full`}
                    style={{
                      width: `${(usedStorage / totalStorage) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </Tooltip>
          </div>
        </div>

        {/* Footer của Modal - Cố định */}
        <div className="flex justify-end space-x-3 flex-none">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Đóng
          </button>
          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Tải lên
          </button>
        </div>
      </div>
    </div>
  ) : null;
};

export default UploadModal;
