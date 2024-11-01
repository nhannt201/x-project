// components/MediaComponent.tsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import Image from "next/image";
import { ComponentType, DropImageType } from "@/types/layout";
import { FiFileText, FiImage, FiSquare } from "react-icons/fi";
import { LuShapes } from "react-icons/lu";
import { FaTable } from "react-icons/fa";
import { MdLineWeight } from "react-icons/md";

type ImageFile = {
  id: number; // Sử dụng photo.id từ Pexels làm id duy nhất
  preview: string;
  full: string; // URL ảnh đầy đủ
  width: number; // Kích thước gốc của ảnh
  height: number;
};

const MediaComponent: React.FC = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState<number | null>(null);
  const [mode, setMode] = useState<"curated" | "search">("curated");

  // Pexels API Key
  const PEXELS_API_KEY =
    "GmznJQ4OBh1XdaerQ0BlTVcoR6SvdG8nEYby9IsiMGQEIDcReJRYXq3F"; // Thay thế bằng API Key thực tế của bạn

  // Số lượng ảnh mỗi lần lấy
  const PER_PAGE = 4;

  // Hàm fetch ảnh từ Pexels
  const fetchImages = async (page: number, query: string | null = null) => {
    setLoading(true);
    try {
      let response;
      if (query) {
        // Tìm kiếm ảnh
        response = await axios.get(
          `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}&page=${page}`,
          {
            headers: {
              Authorization: PEXELS_API_KEY,
            },
          },
        );
      } else {
        // Lấy ảnh curated
        response = await axios.get(
          `https://api.pexels.com/v1/curated?per_page=${PER_PAGE}&page=${page}`,
          {
            headers: {
              Authorization: PEXELS_API_KEY,
            },
          },
        );
      }

      const fetchedImages: ImageFile[] = response.data.photos.map(
        (photo: any) => ({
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

      setTotalResults(response.data.total_results);
    } catch (error) {
      console.error("Error fetching thumbnail from Pexels:", error);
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
    component: DropImageType,
  ) => {
    const { type, src, height, width } = component;
    event.dataTransfer.setData(
      "imageData",
      JSON.stringify({
        droppedType: type,
        droppedSrc: src,
        droppedSize: { height, width },
      }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="flex flex-col h-full">
      {/* Thanh Tìm Kiếm */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm ảnh từ Pexels..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md text-sm"
        />
      </div>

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
            {images.map((img) => (
              <div
                key={img.id}
                className="relative group cursor-pointer"
                onDragStart={(e) =>
                  handleDragStart(e, {
                    type: "image",
                    src: img.full,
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
                    loading="lazy" // Tải ảnh lười để tối ưu hiệu suất
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Nút Hiện thêm */}
        {images.length > 0 && images.length < (totalResults || Infinity) && (
          <div className="flex justify-center mt-6">
            <button
              onClick={handleLoadMore}
              className={`px-4 py-2 bg-blue-500 text-white rounded-md text-sm ${
                loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-600"
              } transition-colors`}
              disabled={loading}
            >
              {loading ? "Đang tải..." : "Hiện thêm"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaComponent;
