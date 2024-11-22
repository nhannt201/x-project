import React, { useState, useEffect, useRef } from "react";
import { RenderComponentProps } from "@/types/editor";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { PostListType } from "@/types/layout";
import { PageOption } from "@/types/page";

const PostListRenderer: React.FC<RenderComponentProps> = ({
  data,
  pageOptions = [],
  isPreview = false,
}) => {
  const {
    selectedPageIds = [],
    defaultDisplayCount = 5,
    columns = "auto",
    rows = "auto",
    borderColor = "#000000",
    backgroundColor = "#ffffff",
    shadowClass = "shadow",
    borderRadius = 8,
    customHeight = 200,
    customWidth = 300,
    sortOrder = "newest",
    filterKeywords = [],
    displayImage = true,
    displayTitle = true,
    displayDescription = true,
  } = data as PostListType;

  // Lấy danh sách bài viết dựa trên selectedPageIds
  let posts: PageOption[] = selectedPageIds
    .map((id) => pageOptions.find((page) => page.id === id))
    .filter((page): page is PageOption => !!page);

  // Nếu chưa có config, lấy một vài bài viết từ pageOptions
  if (selectedPageIds.length === 0) {
    posts = pageOptions.slice(0, defaultDisplayCount);
  }

  // Lọc theo từ khóa
  if (filterKeywords.length > 0) {
    posts = posts.filter((page) => {
      if (!page.keywords) return false;
      const pageKeywords = page.keywords
        .split(",")
        .map((k) => k.trim().toLowerCase());
      return filterKeywords.some((keyword) =>
        pageKeywords.includes(keyword.toLowerCase()),
      );
    });
  }

  // Sắp xếp theo thứ tự
  posts.sort((a, b) => {
    const dateA = new Date(a.updatedAt).getTime();
    const dateB = new Date(b.updatedAt).getTime();
    if (sortOrder === "newest") {
      return dateB - dateA;
    } else {
      return dateA - dateB;
    }
  });

  const [currentStart, setCurrentStart] = useState<number>(0);
  const displayCount = defaultDisplayCount;

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  // Cập nhật kích thước container khi thay đổi kích thước cửa sổ
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Xử lý điều hướng qua lại
  const handlePrev = () => {
    if (showPrev) {
      setCurrentStart((prev) => Math.max(prev - displayCount, 0));
    }
  };

  const handleNext = () => {
    if (showNext) {
      setCurrentStart((prev) =>
        Math.min(prev + displayCount, posts.length - displayCount),
      );
    }
  };

  // Tính toán số cột dựa trên cấu hình hoặc tự động
  const calculateColumns = () => {
    if (typeof columns === "number") {
      return columns;
    }
    // Tự động tính dựa trên kích thước container
    const minColumnWidth = 250; // Độ rộng tối thiểu mỗi cột
    return Math.max(1, Math.floor(containerWidth / minColumnWidth));
  };

  const columnCount = calculateColumns();
  const rowCount =
    typeof rows === "number" ? rows : Math.ceil(displayCount / columnCount);

  // Điều chỉnh số lượng bài viết hiển thị dựa trên cấu hình
  const visiblePosts = posts.slice(currentStart, currentStart + displayCount);

  // Giới hạn số bài viết để hiển thị tối đa dựa trên rows và columns
  const maxDisplayCount =
    typeof rows === "number" ? rows * columnCount : displayCount;
  const finalVisiblePosts = visiblePosts.slice(0, maxDisplayCount);

  // Xử lý khi số bài viết thay đổi
  useEffect(() => {
    if (currentStart + displayCount > posts.length) {
      setCurrentStart(Math.max(posts.length - displayCount, 0));
    }
  }, [posts.length, currentStart, displayCount]);

  // Xác định xem có nên hiển thị nút điều hướng hay không
  const showPrev = currentStart > 0;
  const showNext = currentStart + displayCount < posts.length;

  // Tính toán padding dựa trên việc hiển thị nút điều hướng
  const paddingClasses = `${showPrev || showNext ? "px-24" : "px-4"}`;

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative overflow-hidden ${paddingClasses} py-8`}
    >
      <div
        className={`grid gap-4 transition-all duration-500 ease-in-out`}
        style={{
          gridTemplateColumns: `repeat(${columnCount}, 1fr)`,
          gridAutoRows: "auto",
          transform: `translateY(0)`,
        }}
      >
        {finalVisiblePosts.map((post: PageOption) => (
          <div
            key={post.id}
            className={`border rounded-md overflow-hidden flex flex-col ${
              shadowClass !== "shadow-none" ? shadowClass : ""
            } transition-transform duration-100 ease-in-out transform hover:scale-105`}
            style={{
              borderColor: borderColor,
              backgroundColor: backgroundColor,
              borderRadius: `${borderRadius}px`,
              height: customHeight > 0 ? `${customHeight}px` : "auto",
              width: customWidth > 0 ? `${customWidth}px` : "auto",
            }}
          >
            {/* Thumbnail */}
            {displayImage &&
              (post.thumbnailUrl ? (
                <Image
                  src={post.thumbnailUrl}
                  alt={post.title}
                  width={400}
                  height={200}
                  className="object-cover w-full h-48"
                  loading="lazy"
                />
              ) : post.avatarUrl ? (
                <Image
                  src={post.avatarUrl}
                  alt={post.title}
                  width={400}
                  height={200}
                  className="object-cover w-full h-48"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-48 bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-700">Không có ảnh</span>
                </div>
              ))}

            {/* Nội dung bài viết */}
            <div className="p-4 flex flex-col flex-grow">
              {displayTitle && (
                <>
                  {isPreview ? (
                    <div
                      className="text-lg font-semibold mb-2 hover:underline"
                      onClick={() => {
                        alert(
                          `Link này sẽ chuyển hướng đến trang [/${post.path}] sau khi xuất bản.`,
                        );
                      }}
                    >
                      {post.title.length > 50
                        ? `${post.title.substring(0, 50)}...`
                        : post.title}
                    </div>
                  ) : (
                    <Link
                      href={`/${post.path}`}
                      className="text-lg font-semibold mb-2 hover:underline"
                    >
                      {post.title.length > 50
                        ? `${post.title.substring(0, 50)}...`
                        : post.title}
                    </Link>
                  )}
                </>
              )}
              {displayDescription && (
                <p className="text-gray-600 flex-grow">
                  {post.description
                    ? post.description.length > 100
                      ? `${post.description.substring(0, 100)}...`
                      : post.description
                    : "Không có mô tả."}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Nút điều hướng */}
      {(showPrev || showNext) && (
        <div className="absolute top-1/2 left-4 right-4 flex items-center justify-between transform -translate-y-1/2">
          <button
            onClick={handlePrev}
            disabled={!showPrev}
            className={`bg-white bg-opacity-75 text-gray-800 p-3 rounded-full  shadow transition-transform duration-300 transform hover:scale-110 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed`}
          >
            <FaArrowLeft />
          </button>
          <button
            onClick={handleNext}
            disabled={!showNext}
            className={`bg-white bg-opacity-75 text-gray-800 p-3 rounded-full shadow transition-transform duration-300 transform hover:scale-110 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed`}
          >
            <FaArrowRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default PostListRenderer;
