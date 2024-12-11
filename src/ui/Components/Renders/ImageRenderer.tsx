import React, { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import { RenderComponentProps } from "@/types/editor";
import { ImageType } from "@/types/layout";
import _isEmpty from "lodash/isEmpty";
import { FaExclamationTriangle, FaImage } from "react-icons/fa";
import { getTempMediaUrlFromKey } from "@/actions/mediaActions";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize"; // Import LoadingFullSize

const ImageRenderer: React.FC<RenderComponentProps> = ({
  data,
  baseCDNUrl,
}) => {
  const {
    src,
    alt,
    hashName,
    objectFit,
    borderColor = "#000000",
    borderThickness,
    customWidth,
    customHeight,
    borderRadius,
    priority,
  } = data as ImageType;

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "100%"
      : `${customHeight}px`;

  // Trạng thái cho imagePath, lỗi và loading
  const [imagePathState, setImagePathState] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Bắt đầu với isLoading = true
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3; // Số lần thử lại tối đa

  // Tính toán imagePath nếu baseCDNUrl được cung cấp
  const imagePath = useMemo(() => {
    if (!(_isEmpty(src) || src === undefined)) {
      return src;
    }

    if (baseCDNUrl) {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        return `${baseCDNUrl}/${hashName}`;
      } else {
        return null;
      }
    }
    return imagePathState;
  }, [baseCDNUrl, src, hashName, imagePathState]);

  // Hàm fetchImagePath được định nghĩa với useCallback để có thể gọi lại từ handleError
  const fetchImagePath = useCallback(async () => {
    setIsLoading(true); // Bắt đầu loading khi fetch
    setError(null);
    try {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        // Lấy URL đã ký từ S3 nếu có hashName
        const signedUrl = await getTempMediaUrlFromKey(hashName);
        setImagePathState(signedUrl);
      } else if (!(_isEmpty(src) || src === undefined)) {
        setImagePathState(src);
      } else {
        // Không có imagePath
        setImagePathState(null);
        setError("Không có đường dẫn hình ảnh.");
      }
    } catch {
      // Xử lý lỗi khi không thể lấy imagePath
      setError("Không thể tải hình ảnh.");
      setImagePathState(null);
    }
    // Không đặt setIsLoading(false) ở đây nữa vì sẽ đặt khi hình ảnh đã tải xong
  }, [hashName, src]);

  // Sử dụng useEffect để fetch imagePath khi component mount hoặc khi các phụ thuộc thay đổi
  useEffect(() => {
    fetchImagePath();
  }, [fetchImagePath]);

  // Hàm xử lý lỗi khi hình ảnh không tải được
  const handleError = () => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      fetchImagePath();
    } else {
      setError("Không thể tải hình ảnh sau nhiều lần thử.");
      setIsLoading(false);
    }
  };

  // Hàm xử lý khi hình ảnh đã tải xong
  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  return (
    <div
      style={{
        width: width,
        height: height,
        borderRadius: borderRadius ? `${borderRadius}px` : "0px",
        border: borderColor
          ? `${borderThickness || 0}px solid ${borderColor}`
          : "0px solid transparent",
        position: "relative",
        overflow: "hidden",
      }}
      className="rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {/* Hiển thị Image nếu imagePath tồn tại */}
      {imagePath ? (
        <>
          <Image
            src={imagePath}
            alt={alt ?? "Image Component"}
            fill
            style={{ objectFit: objectFit || "cover" }}
            sizes="(max-width: 768px) 100vw,
                   (max-width: 1200px) 50vw,
                   33vw"
            priority={priority}
            onError={handleError} // Xử lý lỗi khi hình ảnh không tải được
            onLoadingComplete={handleLoadingComplete} // Đặt isLoading thành false khi hình ảnh đã tải xong
          />

          {/* Hiển thị LoadingFullSize khi đang tải */}
          {isLoading && (
            <div className="absolute inset-0">
              <LoadingFullSize />
            </div>
          )}
        </>
      ) : !isLoading && error ? (
        // Hiển thị thông báo lỗi với biểu tượng
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-500">
          <FaExclamationTriangle className="text-4xl mb-2" />
          <span className="text-sm">{error}</span>
        </div>
      ) : (
        // Hiển thị thông báo không có hình ảnh với biểu tượng
        !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
            <FaImage className="text-4xl mb-2" />
            <span className="text-sm">Không có hình ảnh để hiển thị</span>
          </div>
        )
      )}
    </div>
  );
};

export default ImageRenderer;
