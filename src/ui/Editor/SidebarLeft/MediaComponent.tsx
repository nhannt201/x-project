import React, { useState, useEffect, ChangeEvent, DragEvent } from "react";
import Image from "next/image";
import { FiUpload, FiX, FiTrash } from "react-icons/fi";
import { MediaType } from "@/types/media";
import SearchInput from "@/ui/Shared/SearchInput";
import {
  deleteFileStrapi,
  updateFileInfo,
  uploadFilesStrapi,
} from "@/services/uploadService";
import { useRouter } from "next/navigation";
import { useMessageStore } from "@/stores/useMessageStore";
import { useProjectContext } from "@/contexts/ProjectContext";
import { useCommonState } from "@/stores/useCommonState";
import Tooltip from "@mui/material/Tooltip";
import {
  allowedExtensions,
  allowedFileTypes,
  MAX_FILE_SIZE_UPLOAD,
} from "@/utils/constant";
import { useUserContext } from "@/contexts/UserContext";
import { ComponentInitType } from "@/types/layout";
import { getMediaNameDefault, getMediaType } from "@/utils/commonUltils";

const MediaComponent: React.FC = () => {
  const router = useRouter();
  const { plan, projectStorage } = useUserContext();
  const [mediaList, setMediaList] = useState<MediaType[]>([]);
  const [displayedMedia, setDisplayedMedia] = useState<MediaType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [usedStorage, setUsedStorage] = useState<number>(0); // MB
  const totalStorage = plan.features.storage;
  const itemsPerLoad = 8;
  const [isDragging, setIsDragging] = useState(false);
  const setMessage = useMessageStore((state) => state.setMessage);
  const message = useMessageStore((state) => state.message);
  const setShowPopup = useCommonState((state) => state.setShowPopup);
  const totalUsedStorage = (usedStorage / totalStorage) * 100;
  const { mediaData } = useProjectContext();

  useEffect(() => {
    const { total_media_sizes, media } = mediaData;
    setMediaList(media);
    setDisplayedMedia(media.slice(0, itemsPerLoad));
    // Chuyển đổi từ KB sang MB bằng cách chia cho 1000 thay vì 1024
    setUsedStorage((total_media_sizes + projectStorage) / 1000); // Đảm bảo đơn vị là MB
  }, [mediaData, projectStorage]);

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredMedia = mediaList.filter((media) =>
    [media.alternativeText, media.caption, media.name].some((field) =>
      (field ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
    ),
  );

  useEffect(() => {
    setDisplayedMedia(filteredMedia.slice(0, itemsPerLoad));
  }, [searchQuery, mediaList]);

  const openUploadModal = () => {
    setIsUploadOpen(true);
    setShowPopup(true);
  };

  const closeUploadModal = () => {
    setIsUploadOpen(false);
    setSelectedFiles([]);
    setIsDragging(false);
    setShowPopup(false);
  };

  // Hàm xác định loại media dựa trên phần mở rộng hoặc loại MIME
  const getMediaPreview = (file: File | MediaType) => {
    const mimeType = "type" in file ? file.type : (file as MediaType).type;

    if (mimeType.startsWith("image/")) {
      return (
        <Image
          src={
            URL.createObjectURL(file as File) ||
            (file as MediaType).thumbnail ||
            (file as MediaType).url
          }
          alt={(file as MediaType).alternativeText || (file as MediaType).name}
          width={40}
          height={40}
          className="object-cover rounded-md"
        />
      );
    } else if (mimeType.startsWith("audio/")) {
      return (
        <audio controls className="w-full">
          <source
            src={URL.createObjectURL(file as File) || (file as MediaType).url}
            type={mimeType}
          />
          Your browser does not support the audio element.
        </audio>
      );
    } else if (mimeType.startsWith("video/")) {
      return (
        <video controls className="w-full h-24 object-cover rounded-md">
          <source
            src={URL.createObjectURL(file as File) || (file as MediaType).url}
            type={mimeType}
          />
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

      // Giới hạn số tệp tối đa là 5
      if (filesArray.length + selectedFiles.length > 5) {
        const availableSlots = 5 - selectedFiles.length;
        setMessage({
          message: `Bạn chỉ có thể tải lên tối đa 5 tệp mỗi lần.`,
          severity: "warning",
          shown: true,
        });
        filesArray = filesArray.slice(0, availableSlots);
      }

      // Lọc các tệp có định dạng được phép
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

      // Tính toán dung lượng lưu trữ còn lại
      const remainingStorage = totalStorage - usedStorage;

      // Tính tổng kích thước của các tệp đã chọn
      const selectedFilesSize = selectedFiles.reduce(
        (acc, file) => acc + file.size,
        0,
      );

      // Tính tổng kích thước của các tệp mới được tải lên
      const newFilesTotalSize = validFiles.reduce(
        (acc, file) => acc + file.size,
        0,
      );

      // Kiểm tra nếu tổng kích thước vượt quá dung lượng lưu trữ còn lại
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

      const maxUploadSize =
        remainingStorage < MAX_FILE_SIZE_UPLOAD
          ? remainingStorage
          : MAX_FILE_SIZE_UPLOAD;

      const sizeValidFiles = validFiles.filter((file) => {
        const fileSizeMB = file.size / (1000 * 1000); // Chuyển đổi từ byte sang MB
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

  // Hàm xử lý sự kiện paste
  const handlePaste = (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (const item of items) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }

    if (files.length > 0) {
      handleFileChange(files);
    }
  };

  useEffect(() => {
    if (message.shownBackdrop) return;

    const handlePasteEvent = (e: ClipboardEvent) => {
      handlePaste(e);
    };

    window.addEventListener("paste", handlePasteEvent);

    return () => {
      window.removeEventListener("paste", handlePasteEvent);
    };
  }, [selectedFiles, allowedFileTypes, allowedExtensions, usedStorage]);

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

      await uploadFilesStrapi(selectedFiles);

      router.refresh();

      setMessage({
        message: `${selectedFiles.length} tệp mới đã tải lên thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });
      closeUploadModal();
    } catch (error: any) {
      setMessage({
        message: `${error.message || "Có lỗi xảy ra khi tải lên."}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  // Hàm tải thêm hình ảnh
  const loadMore = () => {
    const currentLength = displayedMedia.length;
    const moreMedia = filteredMedia.slice(
      currentLength,
      currentLength + itemsPerLoad,
    );
    setDisplayedMedia([...displayedMedia, ...moreMedia]);
  };

  // Trạng thái cho popup chỉnh sửa
  const [selectedMedia, setSelectedMedia] = useState<MediaType | null>(null);
  const [editData, setEditData] = useState<{
    name: string;
    alternativeText: string;
    caption: string;
  }>({
    name: "",
    alternativeText: "",
    caption: "",
  });

  // Trạng thái cho xác nhận xóa trong popup chỉnh sửa
  const [isDeleteConfirmInEdit, setIsDeleteConfirmInEdit] = useState(false);

  const openEditPopup = (media: MediaType) => {
    setSelectedMedia(media);
    setEditData({
      name: media.name || "",
      alternativeText: media.alternativeText || "",
      caption: media.caption || "",
    });
    setIsDeleteConfirmInEdit(false); // Đảm bảo xác nhận xóa không hiển thị khi mở popup
    setShowPopup(true);
  };

  const closeEditPopup = () => {
    setSelectedMedia(null);
    setEditData({
      name: "",
      alternativeText: "",
      caption: "",
    });
    setIsDeleteConfirmInEdit(false);
    setShowPopup(false);
  };

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateMedia = async () => {
    if (!selectedMedia) return;

    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: `Đang cập nhật thông tin...`,
      });

      await updateFileInfo(selectedMedia.id, editData);

      setMediaList((prev) =>
        prev.map((media) =>
          media.id === selectedMedia.id ? { ...media, ...editData } : media,
        ),
      );

      router.refresh();

      setMessage({
        message: `Cập nhật đa phương tiện thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });

      closeEditPopup();
    } catch (error: any) {
      setMessage({
        message: `${error ? error : "Có lỗi xảy ra khi cập nhật. Vui lòng thử lại sau!"}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  const handleDeleteMedia = async () => {
    if (!selectedMedia) return;

    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: `Đang xóa đa phương tiện...`,
      });

      await deleteFileStrapi(selectedMedia.id);

      // Cập nhật mediaList cục bộ
      setMediaList((prev) =>
        prev.filter((media) => media.id !== selectedMedia.id),
      );

      router.refresh();

      setMessage({
        message: `Xóa đa phương tiện thành công!`,
        severity: "success",
        shown: true,
        shownBackdrop: false,
      });

      closeEditPopup();
    } catch (error: any) {
      setMessage({
        message: `${error ? error : "Có lỗi xảy ra khi xóa. Vui lòng thử lại sau!"}`,
        severity: "error",
        shown: true,
        shownBackdrop: false,
      });
    }
  };

  const confirmDeleteInEdit = () => {
    setIsDeleteConfirmInEdit(true);
  };

  const cancelDeleteInEdit = () => {
    setIsDeleteConfirmInEdit(false);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    component: ComponentInitType,
  ) => {
    const { type, data, name } = component;
    event.dataTransfer.setData(
      "componentData",
      JSON.stringify({
        type,
        data,
        name: `${getMediaNameDefault(type)} ${name}`,
        height: 12,
        width: 3,
      }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="flex flex-col h-full">
      {/* Thanh Tìm Kiếm */}
      <SearchInput
        handleSearch={handleSearch}
        searchQuery={searchQuery}
        placeholder="Tìm kiếm đa phương tiện..."
      />

      {/* Nút Tải Lên */}
      <div className="w-full mb-6">
        <button
          onClick={openUploadModal}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <FiUpload className="mr-2" />
          Tải lên
        </button>
      </div>

      {/* Tiêu đề */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-700">
          Quản lý đa phương tiện
        </h2>
      </div>

      {/* Danh Sách Media */}
      <div
        className="flex-grow overflow-y-auto"
        style={{ height: "calc(100vh - 300px)" }}
      >
        {filteredMedia.length === 0 ? (
          <p className="text-center text-gray-500">
            Không có đa phương tiện để hiển thị.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
            {displayedMedia.map((media) => (
              <div
                key={media.id}
                className="relative cursor-pointer"
                onClick={() => openEditPopup(media)}
                onDragStart={(e) => {
                  const detectType = getMediaType(media.type); // mimetype to type.
                  handleDragStart(e, {
                    type: detectType,
                    data: {
                      hashName: media.hashName,
                      alt: media.alternativeText ?? media.name,
                      ...(detectType === "image" && { objectFit: "contain" }),
                    },
                    name: media.name,
                    height: 12,
                    width: 3,
                  });
                }}
              >
                {/* Container cho media */}
                <div className="relative aspect-square overflow-hidden rounded-md">
                  {media.type.startsWith("image/") ? (
                    <Image
                      src={media.thumbnail ?? media.url}
                      alt={media.alternativeText ?? ""}
                      style={{
                        objectFit: "cover",
                        width: "100%",
                        height: "100%",
                      }}
                      className="object-cover rounded-md"
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL={`data:image/svg+xml;base64,${btoa(`
                        <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" fill="#E5E7EB">
                          <rect width="100%" height="100%" fill="#E5E7EB" />
                        </svg>
                      `)}`}
                      width={300}
                      height={300}
                    />
                  ) : media.type.startsWith("video/") ? (
                    <video
                      className="w-full h-full object-cover rounded-md"
                      src={media.url}
                      muted
                      loop
                      preload="metadata"
                      controls={false}
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : media.type.startsWith("audio/") ? (
                    <div className="flex items-center justify-center h-full bg-gray-100 ">
                      <audio controls className="w-full">
                        <source src={media.url} type={media.type} />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Nút "Hiển thị thêm" */}
      {displayedMedia.length < filteredMedia.length && (
        <div className="flex justify-center mt-6">
          <button
            onClick={loadMore}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Hiển thị thêm
          </button>
        </div>
      )}

      {/* Popup Tải Lên */}
      {isUploadOpen && (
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
                  accept={allowedExtensions.join(", ")} // Cập nhật accept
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
                    {selectedFiles.length === 0 ? (
                      <p>Chưa có tệp nào được chọn để tải lên.</p>
                    ) : null}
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
                            <p className="text-gray-800 font-medium">
                              {file.name}
                            </p>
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
                        {totalUsedStorage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className={`${
                          totalUsedStorage > 95
                            ? "bg-red-600"
                            : totalUsedStorage > 80
                              ? "bg-orange-400"
                              : "bg-blue-600"
                        } h-4 rounded-full`}
                        style={{
                          width: `${totalUsedStorage}%`,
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
                onClick={closeUploadModal}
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
      )}

      {/* Popup Chỉnh sửa Media */}
      {selectedMedia && (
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
                  {selectedMedia.type.startsWith("image/") ? (
                    <Image
                      src={selectedMedia.thumbnail ?? selectedMedia.url}
                      alt={selectedMedia.alternativeText || selectedMedia.name}
                      width={120}
                      height={120}
                      className="object-cover rounded-md"
                      style={{
                        objectFit: "cover",
                        width: "auto",
                        height: "120px",
                      }}
                    />
                  ) : selectedMedia.type.startsWith("video/") ? (
                    <video
                      controls
                      className="w-full h-48 object-cover rounded-md"
                      src={selectedMedia.url}
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : selectedMedia.type.startsWith("audio/") ? (
                    <audio controls className="w-full">
                      <source
                        src={selectedMedia.url}
                        type={selectedMedia.type}
                      />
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
                </div>

                {/* Nút xóa trong popup chỉnh sửa */}
                <div className="mt-4">
                  {!isDeleteConfirmInEdit ? (
                    <button
                      onClick={confirmDeleteInEdit}
                      className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <FiTrash className="mr-2" />
                      Xóa Đa Phương Tiện
                    </button>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <p className="text-gray-700">
                        Bạn có chắc chắn muốn xóa đa phương tiện này?
                      </p>
                      <button
                        onClick={handleDeleteMedia}
                        className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        Xóa
                      </button>
                      <button
                        onClick={cancelDeleteInEdit}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Hủy
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer của Popup - Cố định */}
            <div className="flex justify-end space-x-3 flex-none">
              <button
                onClick={closeEditPopup}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Đóng
              </button>
              <button
                onClick={handleUpdateMedia}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaComponent;
