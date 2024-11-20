import React, { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import { RenderComponentProps } from "@/types/editor";
import { ImageType } from "@/types/layout";
import _isEmpty from "lodash/isEmpty";
import { getSignedUrlForPrivateFile } from "@/services/s3Services";
import { FaExclamationTriangle, FaImage } from "react-icons/fa";

const ImageRenderer: React.FC<RenderComponentProps> = ({
  data,
  baseCDNUrl,
}) => {
  const {
    src,
    alt,
    hashName,
    objectFit,
    borderColor,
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
  const [isLoading, setIsLoading] = useState<boolean>(!baseCDNUrl);
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3; // Số lần thử lại tối đa

  // Tính toán imagePath nếu baseCDNUrl được cung cấp
  const imagePath = useMemo(() => {
    if (baseCDNUrl) {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        return `${baseCDNUrl}/${hashName}`;
      }
      if (!(_isEmpty(src) || src === undefined)) {
        return src;
      } else {
        return null;
      }
    }
    return imagePathState;
  }, [baseCDNUrl, src, hashName, imagePathState]);

  // Hàm fetchImagePath được định nghĩa với useCallback để có thể gọi lại từ handleError
  const fetchImagePath = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        // Lấy URL đã ký từ S3 nếu có hashName
        const signedUrl = await getSignedUrlForPrivateFile(hashName);
        setImagePathState(signedUrl);
      }
      if (!(_isEmpty(src) || src === undefined)) {
        setImagePathState(src);
      } else {
        // Không có imagePath
        setImagePathState(null);
      }
    } catch {
      // Xử lý lỗi khi không thể lấy imagePath
      setError("Không thể tải hình ảnh.");
      setImagePathState(null);
    } finally {
      setIsLoading(false);
    }
  }, [hashName]);

  // Sử dụng useEffect chỉ khi không có baseCDNUrl
  useEffect(() => {
    if (!baseCDNUrl) {
      fetchImagePath();
    }
  }, [baseCDNUrl, fetchImagePath]);

  // Hàm xử lý lỗi khi hình ảnh không tải được
  const handleError = () => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      fetchImagePath();
    } else {
      setError("Không thể tải hình ảnh sau nhiều lần thử.");
    }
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
      {/* Hiển thị skeleton loading hoặc spinner khi đang tải */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
          {/*<FaSpinner className="text-gray-500 text-2xl animate-spin" />*/}
          {/*<span className="ml-2 text-gray-500">Đang tải...</span>*/}
        </div>
      )}

      {/* Hiển thị Image nếu imagePath tồn tại và không đang tải */}
      {!isLoading && imagePath ? (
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
        />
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
