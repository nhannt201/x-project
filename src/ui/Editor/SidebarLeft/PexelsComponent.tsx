import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ComponentInitType } from "@/types/layout";
import { PexelsImageFile, PexelsImages } from "@/types/media";
import { getPexelsImages, getPexelsCurated } from "@/services/pexelsServices";
import SearchInput from "@/ui/Shared/SearchInput";
import { sendGTMEvent } from "@next/third-parties/google";
import { pexelSteps } from "@/utils/guideSteps";
import { useTour } from "@reactour/tour";

const PexelsComponent: React.FC = () => {
  const [images, setImages] = useState<PexelsImageFile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState<number | null>(null);
  const [mode, setMode] = useState<"curated" | "search">("curated");
  const { setIsOpen, setSteps, setCurrentStep } = useTour();

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedPexels");
    if (!tourCompleted) {
      if (setSteps) {
        setSteps(pexelSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedPexels", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep]);

  // Số lượng ảnh mỗi lần lấy
  const PER_PAGE = 8;

  // Hàm fetch ảnh từ Pexels
  const fetchImages = async (page: number, query: string | null = null) => {
    setLoading(true);
    try {
      let res;
      if (query) {
        // Tìm kiếm ảnh
        res = await getPexelsImages({
          query: searchQuery,
          page,
          perPage: PER_PAGE,
        });
      } else {
        // Lấy ảnh curated
        res = await getPexelsCurated({ page, perPage: PER_PAGE });
      }

      if (res === null) return;

      const { photos = [], total_results } = res || {};
      const fetchedImages: PexelsImageFile[] = photos.map(
        (photo: PexelsImages) => ({
          id: photo.id,
          preview: photo.src.medium,
          full: photo.src.large2x,
          width: photo.width,
          height: photo.height,
        }),
      );

      // Kiểm tra và loại bỏ các ảnh trùng lặp dựa trên id
      setImages((prevImages) => {
        const existingIds = new Set(prevImages.map((img) => img.id));
        const newUniqueImages = fetchedImages.filter(
          (img) => !existingIds.has(img.id),
        );
        return [...prevImages, ...newUniqueImages];
      });

      setTotalResults(total_results);
    } catch (error) {
      console.error("Error fetching images from Pexels:", error);
    } finally {
      setLoading(false);
    }
  };

  // useEffect để lấy ảnh khi component mount hoặc khi searchQuery thay đổi
  useEffect(() => {
    // Reset state khi thay đổi mode
    setImages([]);
    setCurrentPage(1);
    setTotalResults(null);

    if (searchQuery.trim() === "") {
      setMode("curated");
      fetchImages(1);
    } else {
      setMode("search");
      fetchImages(1, searchQuery);
      setTotalResults(null);
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Hàm xử lý khi bấm "Hiện thêm"
  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    if (mode === "curated") {
      fetchImages(nextPage);
    } else {
      fetchImages(nextPage, searchQuery);
    }
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    component: ComponentInitType,
  ) => {
    const { type, data } = component;

    sendGTMEvent({
      event: "dragComponent",
      value: `dragged_type_${type}_on_pexels`,
    });

    event.dataTransfer.setData(
      "componentData",
      JSON.stringify({
        type,
        data,
        name: "Hình ảnh",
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
        handleSearch={(e) => setSearchQuery(e.target.value)}
        searchQuery={searchQuery}
        placeholder="Tìm kiếm ảnh từ Pexels..."
        className={"step-pexel1"}
      />

      {/* Tiêu đề */}
      <div className="mb-4">
        {mode === "curated" ? (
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
      {loading && currentPage === 1 ? (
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
        style={{ height: "calc(100vh - 300px)" }}
      >
        {images.length === 0 && !loading ? (
          <p className="text-center text-gray-500">Không có ảnh để hiển thị.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {images.map((img, index) => (
              <div
                key={img.id}
                className={`relative group cursor-pointer ${index === 0 ? "step-pexel2" : ""}`}
                onDragStart={(e) =>
                  handleDragStart(e, {
                    type: "image",
                    data: {
                      src: img.full,
                      objectFit: "contain",
                      borderColor: "#fff",
                    },
                    height: img.height,
                    width: img.width,
                  })
                }
              >
                <div className="relative aspect-square overflow-hidden rounded-md">
                  <Image
                    src={img.preview}
                    alt="Pexels Image"
                    width={300}
                    height={300}
                    style={{ objectFit: "cover" }}
                    className="object-cover rounded-md"
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL={`data:image/svg+xml;base64,${btoa(`
          <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" fill="#E5E7EB">
            <rect width="100%" height="100%" fill="#E5E7EB" />
          </svg>
        `)}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Nút Hiện thêm */}
        {images.length > 0 && images.length < (totalResults || Infinity) && (
          <div className="flex justify-center mt-6 step-pexel3">
            <button
              onClick={handleLoadMore}
              className={`px-4 py-2 bg-blue-600 text-white rounded-md text-sm ${
                loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"
              } transition-colors`}
              disabled={loading}
            >
              {loading ? "Đang tải..." : "Hiển thị thêm"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PexelsComponent;
