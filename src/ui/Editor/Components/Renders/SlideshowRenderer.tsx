// components/SlideshowRenderer.tsx
import React, { useEffect, useRef, useState, useCallback, memo } from "react";
import { RenderComponentProps } from "@/types/editor";
import { SlideshowItem, SlideshowType } from "@/types/layout";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { getTempMediaUrlFromKey } from "@/app/actions/mediaActions";
import _isEmpty from "lodash/isEmpty";

interface PageOption {
  id: string;
  title: string;
  path: string;
}

const SlideshowRenderer: React.FC<
  RenderComponentProps & { pageOptions: PageOption[]; isPreview?: boolean }
> = ({ data, pageOptions = [], isPreview = false, isEditMode }) => {
  const {
    showButtons = true,
    displayDuration = 3000,
    transitionEffect = "slide",
    slideshowItems = [],
  } = data as SlideshowType;

  const [currentIndex, setCurrentIndex] = useState(0);
  const slideshowRef = useRef<NodeJS.Timeout | null>(null);

  // Chuyển tới ảnh tiếp theo
  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === slideshowItems.length - 1 ? 0 : prevIndex + 1,
    );
  }, [slideshowItems.length]);

  // Chuyển tới ảnh trước
  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? slideshowItems.length - 1 : prevIndex - 1,
    );
  }, [slideshowItems.length]);

  // Tự động chuyển đổi ảnh
  useEffect(() => {
    if (isEditMode) return;

    if (slideshowItems.length > 1) {
      slideshowRef.current = setInterval(() => {
        nextSlide();
      }, displayDuration);
    }
    return () => {
      if (slideshowRef.current) {
        clearInterval(slideshowRef.current);
      }
    };
  }, [nextSlide, displayDuration, slideshowItems.length]);

  // Dừng tự động khi di chuột vào slideshow
  const handleMouseEnter = () => {
    if (slideshowRef.current) {
      clearInterval(slideshowRef.current);
    }
  };

  // Tiếp tục tự động khi rời khỏi slideshow
  const handleMouseLeave = () => {
    if (slideshowItems.length > 1) {
      slideshowRef.current = setInterval(() => {
        nextSlide();
      }, displayDuration);
    }
  };

  // Hiệu ứng chuyển tiếp
  const getTransitionClass = () => {
    switch (transitionEffect) {
      case "fade":
        return "transition-opacity duration-1000";
      case "slide":
      default:
        return "transition-transform duration-1000";
    }
  };

  // Kiểm tra nếu không có slideshowItems
  if (slideshowItems.length === 0) {
    return (
      <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded">
        <p className="text-gray-500">Không có ảnh nào để hiển thị.</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {slideshowItems.map((item, index) => (
        <MemoizedSlide
          key={item.id}
          item={item}
          isActive={index === currentIndex}
          transitionEffect={transitionEffect}
          pageOptions={pageOptions}
          isPreview={isPreview}
        />
      ))}

      {/* Nút Prev và Next chỉ hiển thị khi hover */}
      {showButtons && slideshowItems.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-blue-300 bg-opacity-75 text-white p-2 rounded-full hover:bg-blue-400 focus:outline-none opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Quay lại ảnh trước"
          >
            <FaArrowLeft />
          </button>

          <button
            onClick={nextSlide}
            className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-blue-300 bg-opacity-75 text-white p-2 rounded-full hover:bg-blue-400 focus:outline-none opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Chuyển đến ảnh tiếp theo"
          >
            <FaArrowRight />
          </button>
        </>
      )}
    </div>
  );
};

interface SlideProps {
  item: SlideshowItem;
  isActive: boolean;
  transitionEffect: "slide" | "fade";
  pageOptions: PageOption[];
  isPreview: boolean;
}

const Slide: React.FC<SlideProps> = ({
  item,
  isActive,
  transitionEffect,
  pageOptions,
  isPreview,
}) => {
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3;

  // Tính toán imagePath
  useEffect(() => {
    const fetchImage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (!(_isEmpty(item.src) || item.src === undefined)) {
          setImagePath(item.src);
        } else if (!(_isEmpty(item.hashName) || item.hashName === undefined)) {
          const signedUrl = await getTempMediaUrlFromKey(item.hashName);
          setImagePath(signedUrl);
        } else {
          setImagePath(null);
        }
      } catch (err) {
        setError("Không thể tải hình ảnh.");
        setImagePath(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImage();
  }, [item.src, item.hashName]);

  // Hàm xử lý lỗi khi hình ảnh không tải được
  const handleError = () => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      setImagePath(null); // Reset imagePath để retry
    } else {
      setError("Không thể tải hình ảnh sau nhiều lần thử.");
    }
  };

  // Hàm lấy URL liên kết
  const getLink = () => {
    if (item.linkType === "page" && item.pageId) {
      const page = pageOptions.find((p) => p.id === item.pageId);
      return page ? `/${page.path}` : "#";
    } else if (item.linkType === "custom" && item.link) {
      return item.link;
    } else {
      return "#";
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPreview) {
      e.preventDefault();
      alert(`Thao tác này sẽ mở trang ${getLink()} khi bạn xuất bản!`);
    }
  };

  // Hiệu ứng chuyển tiếp
  const slideStyle: React.CSSProperties =
    transitionEffect === "fade"
      ? {
          opacity: isActive ? 1 : 0,
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }
      : {
          transform: `translateX(${isActive ? 0 : 100}%)`,
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        };

  const transitionStyle: React.CSSProperties =
    transitionEffect === "fade"
      ? { transition: "opacity 1s ease-in-out" }
      : { transition: "transform 1s ease-in-out" };

  return (
    <div
      className={`w-full h-full `}
      style={{ ...slideStyle, ...transitionStyle }}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          {/*<span className="text-gray-500">Đang tải...</span>*/}
        </div>
      )}

      {!isLoading && imagePath ? (
        <Link href={getLink()} passHref>
          <div
            onClick={(e) =>
              handleLinkClick(
                e as unknown as React.MouseEvent<HTMLAnchorElement>,
              )
            }
            className="w-full h-full cursor-pointer"
          >
            <div
              style={{
                width: item.width,
                height: item.height,
                position: "relative",
                margin: "0 auto",
              }}
            >
              <Image
                src={imagePath}
                alt={item.linkType ? `Ảnh ${item.id}` : "Ảnh trình chiếu"}
                layout="fill"
                objectFit={item.objectFit || "cover"}
                onError={handleError}
                priority={item.target === "_self"}
              />
            </div>
          </div>
        </Link>
      ) : !isLoading && error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-500">
          <span className="text-xl">!</span>
          <span className="text-sm">{error}</span>
        </div>
      ) : (
        !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
            <span className="text-2xl">📷</span>
            <span className="text-sm">Không có hình ảnh để hiển thị</span>
          </div>
        )
      )}
    </div>
  );
};

// Memoize the Slide component to prevent unnecessary re-renders
const MemoizedSlide = memo(Slide);

export default SlideshowRenderer;
