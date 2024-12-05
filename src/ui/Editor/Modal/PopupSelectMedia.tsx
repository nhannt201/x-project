import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { MediaType, PexelsImageFile, PexelsImages } from "@/types/media";
import { FiCheck, FiPlay } from "react-icons/fi";
import { useMessageStore } from "@/stores/useMessageStore";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { getPexelsImages, getPexelsCurated } from "@/services/pexelsServices";
import SearchInput from "@/ui/Shared/SearchInput";
import { useUserContext } from "@/contexts/UserContext";
import { decryptHook } from "@/utils/clientEncryption";

interface PopupSelectMediaProps {
  isOpen: boolean;
  onClose: () => void;
  mediaType: "image" | "video" | "audio"; // Specify the media type
  onSelect: (selectedValue: string, isHashName: boolean) => void;
}

const PopupSelectMedia: React.FC<PopupSelectMediaProps> = ({
  isOpen,
  onClose,
  mediaType,
  onSelect,
}) => {
  // Cấu hình cho phép hiển thị tab "URL"
  const ALLOW_URL_TAB = false; // Đặt là true để hiển thị tab "URL", false để ẩn

  const { publicKey } = useUserContext();
  const { data } = useProjectContext();

  const { mediaData } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const [internalMediaList, setInternalMediaList] = useState<MediaType[]>([]);
  const [pexelsImages, setPexelsImages] = useState<PexelsImageFile[]>([]);
  const [displayedInternalMedia, setDisplayedInternalMedia] = useState<
    MediaType[]
  >([]);
  const [displayedPexelsImages, setDisplayedPexelsImages] = useState<
    PexelsImageFile[]
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const itemsPerLoad = 12;
  const [selectedInternalMedia, setSelectedInternalMedia] =
    useState<MediaType | null>(null);
  const [selectedPexelsImage, setSelectedPexelsImage] =
    useState<PexelsImageFile | null>(null);
  const [selectedUrlMedia, setSelectedUrlMedia] = useState<string>(""); // Thêm state cho URL media
  const [currentPageInternal, setCurrentPageInternal] = useState(1);
  const [currentPagePexels, setCurrentPagePexels] = useState(1);
  const [activeTab, setActiveTab] = useState<"internal" | "pexels" | "url">(
    "internal",
  ); // Thêm "url" vào activeTab
  const [loading, setLoading] = useState(false); // Thêm state loading
  const setMessage = useMessageStore((state) => state.setMessage);

  // Map general mediaType to MIME type prefix
  const mediaTypePrefixMap: Record<"image" | "video" | "audio", string> = {
    image: "image/",
    video: "video/",
    audio: "audio/",
  };

  useEffect(() => {
    if (mediaData) {
      const filteredMedia = mediaData.media.filter((media) =>
        media.type.startsWith(mediaTypePrefixMap[mediaType]),
      );
      setInternalMediaList(filteredMedia);
      setDisplayedInternalMedia(filteredMedia.slice(0, itemsPerLoad));
      setSelectedInternalMedia(null); // Reset selection khi mediaType thay đổi
      setSelectedPexelsImage(null);
      setSelectedUrlMedia(""); // Reset URL selection
      setCurrentPageInternal(1); // Reset pagination
      setCurrentPagePexels(1); // Reset pagination Pexels
      setActiveTab("internal"); // Reset tab khi mediaType thay đổi
      setPexelsImages([]); // Reset Pexels images khi mediaType thay đổi
      setDisplayedPexelsImages([]); // Reset displayed Pexels images
      setSearchQuery(""); // Reset search query khi mediaType thay đổi
    }
  }, [mediaData, mediaType]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setCurrentPageInternal(1);
    setCurrentPagePexels(1);

    if (activeTab === "internal") {
      const filtered = internalMediaList.filter((media) =>
        [media.alternativeText, media.caption, media.name].some((field) =>
          (field ?? "").toLowerCase().includes(query.toLowerCase()),
        ),
      );
      setDisplayedInternalMedia(filtered.slice(0, itemsPerLoad * 1));
    } else if (activeTab === "pexels") {
      setPexelsImages([]);
      setDisplayedPexelsImages([]);
      fetchPexelsImages(1, query);
    }
    // Không cần xử lý cho tab "url" vì nó không phụ thuộc vào tìm kiếm
  };

  useEffect(() => {
    if (activeTab === "internal") {
      const filtered = internalMediaList.filter((media) =>
        [media.alternativeText, media.caption, media.name].some((field) =>
          (field ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      );
      setDisplayedInternalMedia(
        filtered.slice(0, itemsPerLoad * currentPageInternal),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, internalMediaList, currentPageInternal, activeTab]);

  const handleLoadMore = () => {
    if (activeTab === "internal") {
      const nextPage = currentPageInternal + 1;
      setCurrentPageInternal(nextPage);
      const filtered = internalMediaList.filter((media) =>
        [media.alternativeText, media.caption, media.name].some((field) =>
          (field ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      );
      setDisplayedInternalMedia(filtered.slice(0, itemsPerLoad * nextPage));
    } else if (activeTab === "pexels") {
      const nextPage = currentPagePexels + 1;
      setCurrentPagePexels(nextPage);
      fetchPexelsImages(nextPage, searchQuery);
    }
    // Không cần xử lý cho tab "url"
  };

  const fetchPexelsImages = async (page: number, query: string) => {
    setLoading(true); // Bắt đầu loading
    try {
      let res;
      if (query.trim() === "") {
        // Lấy ảnh curated
        res = await getPexelsCurated({ page, perPage: itemsPerLoad });
      } else {
        // Tìm kiếm ảnh
        res = await getPexelsImages({ query, page, perPage: itemsPerLoad });
      }

      if (res === null) return;

      const { photos = [] } = res || {};
      const fetchedImages: PexelsImageFile[] = photos.map(
        (photo: PexelsImages) => ({
          id: photo.id,
          preview: photo.src.medium,
          full: photo.src.large2x,
          width: photo.width,
          height: photo.height,
          photographer: photo.photographer, // Loại bỏ khi render
          url: photo.url,
        }),
      );

      // Kiểm tra và loại bỏ các ảnh trùng lặp dựa trên id
      setPexelsImages((prevImages) => {
        const existingIds = new Set(prevImages.map((img) => img.id));
        const newUniqueImages = fetchedImages.filter(
          (img) => !existingIds.has(img.id),
        );
        return [...prevImages, ...newUniqueImages];
      });

      // Thêm ảnh mới vào dưới cùng của danh sách, đảm bảo không trùng lặp
      setDisplayedPexelsImages((prev) => [
        ...prev,
        ...fetchedImages.filter(
          (img) => !prev.some((existingImg) => existingImg.id === img.id),
        ),
      ]);
    } catch (error) {
      console.error("Error fetching images from Pexels:", error);
      setMessage({
        message: "Có lỗi xảy ra khi tải ảnh từ Pexels. Vui lòng thử lại sau.",
        severity: "error",
        shown: true,
      });
    } finally {
      setLoading(false); // Kết thúc loading
    }
  };

  const handleSelect = () => {
    if (activeTab === "internal" && selectedInternalMedia) {
      onSelect(selectedInternalMedia.hashName, true);
      onClose();
    } else if (activeTab === "pexels" && selectedPexelsImage) {
      onSelect(selectedPexelsImage.full, false);
      onClose();
    } else if (activeTab === "url" && selectedUrlMedia.trim() !== "") {
      // Xử lý chọn từ URL
      onSelect(selectedUrlMedia.trim(), false);
      onClose();
    } else {
      setMessage({
        message: "Vui lòng chọn một tệp để tiếp tục.",
        severity: "warning",
        shown: true,
      });
    }
  };

  // Nếu không mở, không hiển thị gì cả
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-4xl p-6 relative flex flex-col h-[80vh] max-h-[90vh]">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              Chọn{" "}
              {mediaType === "image"
                ? "Hình Ảnh"
                : mediaType === "video"
                  ? "Video"
                  : "Âm Thanh"}
            </h3>
          </div>

          {/* Tabs */}
          {(mediaType === "image" || mediaType === "video") && (
            <div className="flex mb-4 border-b">
              <button
                className={`px-4 py-2 -mb-px border-b-2 font-medium text-sm ${
                  activeTab === "internal"
                    ? "border-blue-500 text-blue-500"
                    : "border-transparent text-gray-500 hover:text-blue-500"
                }`}
                onClick={() => setActiveTab("internal")}
              >
                Media của tôi
              </button>

              {/* Hiển thị tab "Ảnh từ Pexels" chỉ khi mediaType là "image" */}
              {mediaType === "image" && (
                <button
                  className={`px-4 py-2 -mb-px border-b-2 font-medium text-sm ${
                    activeTab === "pexels"
                      ? "border-blue-500 text-blue-500"
                      : "border-transparent text-gray-500 hover:text-blue-500"
                  }`}
                  onClick={() => {
                    setActiveTab("pexels");
                    if (pexelsImages.length === 0) {
                      fetchPexelsImages(1, "");
                    }
                  }}
                >
                  Ảnh từ Pexels
                </button>
              )}

              {/* Hiển thị tab "URL" nếu ALLOW_URL_TAB là true */}
              {ALLOW_URL_TAB && (
                <button
                  className={`px-4 py-2 -mb-px border-b-2 font-medium text-sm ${
                    activeTab === "url"
                      ? "border-blue-500 text-blue-500"
                      : "border-transparent text-gray-500 hover:text-blue-500"
                  }`}
                  onClick={() => setActiveTab("url")}
                >
                  URL
                </button>
              )}
            </div>
          )}

          {/* Nội dung theo tab */}
          {(mediaType === "image" || mediaType === "video") && (
            <>
              {mediaType === "image" && activeTab === "pexels" ? (
                <div className="flex flex-col flex-1">
                  {/* Thanh Tìm Kiếm */}
                  <SearchInput
                    handleSearch={handleSearch} // Sử dụng cùng một hàm handleSearch
                    searchQuery={searchQuery}
                    placeholder="Tìm kiếm ảnh từ Pexels..."
                  />

                  {/* Tiêu đề */}
                  <div className="mb-4">
                    {searchQuery.trim() === "" ? (
                      <h2 className="text-lg font-semibold text-gray-700">
                        Ảnh nổi bật trên Pexels
                      </h2>
                    ) : (
                      <h2 className="text-lg font-semibold text-gray-700">
                        Kết quả từ Pexels
                      </h2>
                    )}
                  </div>

                  {/* Hiển thị Loading */}
                  {loading && currentPagePexels === 1 ? (
                    <div className="flex justify-center items-center my-8">
                      <svg
                        className="animate-spin h-10 w-10 text-blue-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                    </div>
                  ) : null}

                  {/* Danh Sách Ảnh từ Pexels */}
                  <div
                    className="flex-grow overflow-y-auto"
                    style={{ height: "30vh" }} // Thay đổi chiều cao thành 30vh
                  >
                    {displayedPexelsImages.length === 0 && !loading ? (
                      <p className="text-center text-gray-500">
                        Không có ảnh để hiển thị.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {displayedPexelsImages.map((img) => (
                          <div
                            key={`pexels-${img.id}`} // Thêm tiền tố 'pexels-' để đảm bảo key duy nhất
                            className={`relative group cursor-pointer border ${
                              selectedPexelsImage?.id === img.id
                                ? "border-blue-500"
                                : "border-transparent"
                            } rounded-md overflow-hidden`}
                            onClick={() => {
                              setSelectedPexelsImage(img);
                              setSelectedInternalMedia(null); // Đảm bảo chỉ chọn một media
                              setSelectedUrlMedia(""); // Reset URL selection
                            }}
                          >
                            <Image
                              src={img.preview}
                              alt={`Hình ảnh từ Pexels`}
                              width={300}
                              height={200}
                              className="object-contain w-full h-48 bg-gray-100"
                              loading="lazy"
                            />
                            {/* Overlay for selected media */}
                            {selectedPexelsImage?.id === img.id && (
                              <div className="absolute inset-0 bg-blue-500 bg-opacity-25 flex items-center justify-center">
                                <FiCheck className="text-white text-3xl" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Nút Hiển Thị Thêm */}
                  {displayedPexelsImages.length > 0 &&
                    displayedPexelsImages.length < 1000 && (
                      <div className="flex justify-center mt-6">
                        <button
                          onClick={handleLoadMore}
                          className={`px-4 py-2 bg-blue-600 text-white rounded-md text-sm ${
                            loading
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:bg-blue-700"
                          } transition-colors`}
                          disabled={
                            loading || displayedPexelsImages.length >= 1000
                          }
                        >
                          {loading ? "Đang tải..." : "Hiển thị thêm"}
                        </button>
                      </div>
                    )}
                </div>
              ) : activeTab === "url" ? (
                <div className="flex flex-col flex-1">
                  {/* Tiêu đề */}
                  <div className="mb-4">
                    <h2 className="text-lg font-semibold text-gray-700">
                      Nhập URL{" "}
                      {mediaType === "image"
                        ? "Ảnh"
                        : mediaType === "video"
                          ? "Video"
                          : ""}
                    </h2>
                  </div>

                  {/* Form nhập URL */}
                  <div className="flex flex-col space-y-4">
                    <input
                      type="text"
                      value={selectedUrlMedia}
                      onChange={(e) => {
                        setSelectedUrlMedia(e.target.value);
                        setSelectedInternalMedia(null);
                        setSelectedPexelsImage(null);
                      }}
                      placeholder={`Nhập đường dẫn URL của ${mediaType === "image" ? "ảnh" : "video"}...`}
                      className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {selectedUrlMedia && (
                      <div className="flex justify-center">
                        {mediaType === "image" ? (
                          <div className="relative border rounded-md overflow-hidden w-64 h-64">
                            <Image
                              src={selectedUrlMedia}
                              alt={`${mediaType === "image" ? "Ảnh" : "Video"} từ URL`}
                              layout="fill"
                              objectFit="contain"
                              onError={() => {
                                setMessage({
                                  message:
                                    "URL không hợp lệ hoặc không thể tải ảnh.",
                                  severity: "error",
                                  shown: true,
                                });
                                setSelectedUrlMedia("");
                              }}
                            />
                          </div>
                        ) : mediaType === "video" ? (
                          <div className="relative border rounded-md overflow-hidden w-64 h-64">
                            <video
                              className="w-full h-full object-contain bg-gray-100"
                              src={selectedUrlMedia}
                              controls
                              onError={() => {
                                setMessage({
                                  message:
                                    "URL không hợp lệ hoặc không thể tải video.",
                                  severity: "error",
                                  shown: true,
                                });
                                setSelectedUrlMedia("");
                              }}
                            />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-1">
                  {/* Thanh Tìm Kiếm */}
                  <div className="mb-4">
                    <SearchInput
                      handleSearch={handleSearch}
                      searchQuery={searchQuery}
                      placeholder={`Tìm kiếm ${
                        mediaType === "image"
                          ? "hình ảnh"
                          : mediaType === "video"
                            ? "video"
                            : "âm thanh"
                      }...`}
                    />
                  </div>

                  {/* Media Grid */}
                  <div className="flex-1 overflow-y-auto">
                    {activeTab === "internal" &&
                    displayedInternalMedia.length === 0 ? (
                      <p className="text-center text-gray-500">
                        Không có{" "}
                        {mediaType === "image"
                          ? "hình ảnh"
                          : mediaType === "video"
                            ? "video"
                            : "âm thanh"}{" "}
                        để hiển thị.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {activeTab === "internal" &&
                          displayedInternalMedia.map((media) => (
                            <div
                              key={`internal-${media.id}`} // Thêm tiền tố 'internal-' để đảm bảo key duy nhất
                              className={`relative group cursor-pointer border ${
                                selectedInternalMedia?.id === media.id
                                  ? "border-blue-500"
                                  : "border-transparent"
                              } rounded-md overflow-hidden`}
                              onClick={() => {
                                setSelectedInternalMedia(media);
                                setSelectedPexelsImage(null); // Đảm bảo chỉ chọn một media
                                setSelectedUrlMedia(""); // Reset URL selection
                              }}
                            >
                              {media.type.startsWith("image/") && (
                                <Image
                                  src={media.thumbnail || media.url}
                                  alt={media.alternativeText || media.name}
                                  width={300}
                                  height={200}
                                  className="object-contain w-full h-48 bg-gray-100"
                                  loading="lazy"
                                />
                              )}
                              {media.type.startsWith("video/") && (
                                <div className="relative w-full h-48 bg-gray-100">
                                  <video
                                    className="w-full h-full object-cover"
                                    src={media.url}
                                    muted
                                    loop
                                    preload="metadata"
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-25 transition-opacity duration-200">
                                    <FiPlay className="text-white text-3xl opacity-0 group-hover:opacity-100" />
                                  </div>
                                </div>
                              )}
                              {media.type.startsWith("audio/") && (
                                <div className="flex items-center justify-center h-48 bg-gray-100">
                                  <audio controls className="w-full">
                                    <source src={media.url} type={media.type} />
                                    Trình duyệt của bạn không hỗ trợ phần tử âm
                                    thanh.
                                  </audio>
                                </div>
                              )}
                              {/* Overlay for selected media */}
                              {selectedInternalMedia?.id === media.id && (
                                <div className="absolute inset-0 bg-blue-500 bg-opacity-25 flex items-center justify-center">
                                  <FiCheck className="text-white text-3xl" />
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Nút Hiển Thị Thêm cho Media Nội Bộ */}
                  {activeTab === "internal" &&
                    displayedInternalMedia.length < internalMediaList.length &&
                    displayedInternalMedia.length > 0 && (
                      <div className="flex justify-center mt-4">
                        <button
                          onClick={handleLoadMore}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          Hiển thị thêm
                        </button>
                      </div>
                    )}
                </div>
              )}
            </>
          )}

          {/* Footer Actions - Luôn luôn hiển thị */}
          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Đóng
            </button>
            <button
              onClick={handleSelect}
              className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                (activeTab === "internal" && selectedInternalMedia) ||
                (activeTab === "pexels" && selectedPexelsImage) ||
                (activeTab === "url" && selectedUrlMedia.trim() !== "")
                  ? ""
                  : "opacity-50 cursor-not-allowed"
              }`}
              disabled={
                !(
                  (activeTab === "internal" && selectedInternalMedia) ||
                  (activeTab === "pexels" && selectedPexelsImage) ||
                  (activeTab === "url" && selectedUrlMedia.trim() !== "")
                )
              }
            >
              Chọn
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PopupSelectMedia;
