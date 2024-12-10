import React, { useState, useEffect, ChangeEvent } from "react";
import Image from "next/image";
import { FiUpload, FiCheckCircle, FiLock, FiMusic } from "react-icons/fi"; // Thêm FiMusic vào import
import { MediaType } from "@/types/media";
import SearchInput from "@/ui/Shared/SearchInput";
import { useCommonState } from "@/stores/useCommonState";

import { useUserContext } from "@/contexts/UserContext";
import { ComponentInitType } from "@/types/layout";
import { getMediaNameDefault, getMediaType } from "@/utils/commonUltils";
import Tooltip from "@mui/material/Tooltip";
import UploadModal from "@/ui/Editor/Modal/UploadModal";
import EditMediaPopup from "@/ui/Editor/Modal/EditMediaPopup";
import { sendGTMEvent } from "@next/third-parties/google";
import { useStorageStore } from "@/stores/useStorageStore";
import { useTour } from "@reactour/tour";
import { mediaSteps } from "@/utils/guideSteps";

const MediaComponent: React.FC = () => {
  const { plan } = useUserContext();
  const [mediaList, setMediaList] = useState<MediaType[]>([]);
  const [displayedMedia, setDisplayedMedia] = useState<MediaType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [usedStorage, setUsedStorage] = useState<number>(0); // MB
  const totalStorage = plan.features.storage;
  const itemsPerLoad = 8;
  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedMedia");
    if (!tourCompleted) {
      if (setSteps) {
        const validSteps = mediaSteps.filter((step) =>
          document.querySelector(step.selector),
        );
        setSteps(validSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedMedia", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep]);

  const projectMediaStore = useStorageStore((state) => state.projectMedia);
  const projectStorage = useStorageStore((state) => state.projectStorage);

  useEffect(() => {
    const { total_media_sizes, media } = projectMediaStore;
    setMediaList(media);
    setDisplayedMedia(media.slice(0, itemsPerLoad));
    setUsedStorage((total_media_sizes + projectStorage) / 1000); // MB
  }, [projectMediaStore, projectStorage]);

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
    sendGTMEvent({
      event: "btnUploadMedia",
      value: `clicked_open_modal_upload_media`,
    });
  };

  const closeUploadModal = () => {
    setIsUploadOpen(false);
    sendGTMEvent({
      event: "btnUploadMedia",
      value: `clicked_close_modal_upload_media`,
    });
  };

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
  const setShowPopup = useCommonState((state) => state.setShowPopup);

  const openEditPopup = (media: MediaType) => {
    setSelectedMedia(media);
    setShowPopup(true);
  };

  const closeEditPopup = () => {
    setSelectedMedia(null);
    setShowPopup(false);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    component: ComponentInitType,
  ) => {
    const { type, data, name, width, height } = component;
    sendGTMEvent({
      event: "dragComponent",
      value: `dragged_type_${type}_on_media`,
    });
    event.dataTransfer.setData(
      "componentData",
      JSON.stringify({
        type,
        data,
        name: `${getMediaNameDefault(type)} ${name}`,
        height,
        width,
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
        className={"step-media1"}
      />

      {/* Nút Tải Lên */}
      <div className="w-full mb-6 step-media2">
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
        className="flex-grow overflow-y-auto step-media3"
        style={{ height: "calc(100vh - 300px)" }}
      >
        {filteredMedia.length === 0 ? (
          <p className="text-center text-gray-500">
            Không có đa phương tiện để hiển thị.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
            {displayedMedia.map((media, index) => (
              <div
                key={media.id}
                className="relative cursor-pointer"
                draggable={true} // Thêm thuộc tính draggable
                onClick={() => openEditPopup(media)}
                onDragStart={(e) => {
                  const detectType = getMediaType(media.type);
                  handleDragStart(e, {
                    type: detectType,
                    data: {
                      hashName: media.hashName,
                      alt: media.alternativeText ?? media.name,
                      ...(detectType === "image" && { objectFit: "contain" }),
                      ...(detectType === "audio" && { controls: true }),
                    },
                    name: media.name,
                    height: detectType === "image" ? 12 : 3, // Tùy chỉnh kích thước nếu cần
                    width: detectType === "image" ? 3 : 2, // Tùy chỉnh kích thước nếu cần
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
                      <FiMusic className="text-gray-500" size={40} />{" "}
                      {/* Hiển thị biểu tượng âm thanh */}
                    </div>
                  ) : null}
                </div>

                {/* Biểu tượng trạng thái công khai */}
                <div className={`absolute top-2 right-2`}>
                  {media.isPublic ? (
                    <Tooltip title="Đã công khai" arrow>
                      <FiCheckCircle className="text-green-500" size={20} />
                    </Tooltip>
                  ) : (
                    <Tooltip title="Chưa công khai" arrow>
                      <FiLock className="text-gray-500" size={20} />
                    </Tooltip>
                  )}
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
      <UploadModal
        isOpen={isUploadOpen}
        onClose={closeUploadModal}
        totalStorage={totalStorage}
        usedStorage={usedStorage}
      />

      {/* Popup Chỉnh sửa Media */}
      {selectedMedia && (
        <EditMediaPopup media={selectedMedia} onClose={closeEditPopup} />
      )}
    </div>
  );
};

export default MediaComponent;
