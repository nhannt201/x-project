import React, { useEffect, useState, useMemo, useCallback } from "react";
import { RenderComponentProps } from "@/types/editor";
import { VideoType } from "@/types/layout";
import _isEmpty from "lodash/isEmpty";
import { FaExclamationTriangle, FaVideo } from "react-icons/fa";
import { getTempMediaUrlFromKey } from "@/actions/mediaActions";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize"; // Import LoadingFullSize

const VideoRenderer: React.FC<RenderComponentProps> = ({
  data,
  baseCDNUrl,
  isEditMode = false,
}) => {
  const {
    hashName,
    src, // Thêm trường src
    borderColor = "#000000",
    borderThickness,
    customWidth,
    customHeight,
    borderRadius,
    objectFit,
    controls,
    autoPlay,
    loop,
    muted,
    priority,
  } = data as VideoType;

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "auto"
      : `${customHeight}px`;

  // Trạng thái cho videoPath, lỗi và loading
  const [videoPathState, setVideoPathState] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    !baseCDNUrl && !_isEmpty(hashName),
  );
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3; // Số lần thử lại tối đa

  // Tính toán videoSrc
  const videoSrc = useMemo(() => {
    if (src && src.trim() !== "") {
      return src;
    } else if (baseCDNUrl && hashName && !_isEmpty(hashName)) {
      return `${baseCDNUrl}/${hashName}`;
    } else {
      return videoPathState;
    }
  }, [src, baseCDNUrl, hashName, videoPathState]);

  // Hàm fetchVideoPath được định nghĩa với useCallback để có thể gọi lại từ handleError
  const fetchVideoPath = useCallback(async () => {
    if (src && src.trim() !== "") {
      // Nếu src được cung cấp, không cần fetch videoPath
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        // Lấy URL đã ký từ S3 nếu có hashName
        const signedUrl = await getTempMediaUrlFromKey(hashName);
        setVideoPathState(signedUrl);
      } else {
        // Không có hashName, không có videoPath
        setVideoPathState(null);
      }
    } catch {
      // Xử lý lỗi khi không thể lấy videoPath
      setError("Không thể tải video.");
      setVideoPathState(null);
    } finally {
      // Không đặt setIsLoading(false) ở đây nữa vì chúng ta sẽ đặt nó khi video đã tải xong
    }
  }, [hashName, src]);

  // Sử dụng useEffect chỉ khi không có src và không có baseCDNUrl
  useEffect(() => {
    if (!src && !baseCDNUrl && !_isEmpty(hashName)) {
      fetchVideoPath();
    } else {
      setIsLoading(false); // Không cần tải nếu src hoặc baseCDNUrl có sẵn
    }
  }, [baseCDNUrl, hashName, fetchVideoPath, src]);

  // Hàm xử lý lỗi khi video không tải được
  const handleError = () => {
    if (src && src.trim() !== "") {
      // Nếu src được cung cấp, không thử lại
      setError("Không thể tải video từ URL đã cung cấp.");
      setIsLoading(false);
    } else if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      fetchVideoPath();
    } else {
      setError("Không thể tải video sau nhiều lần thử.");
      setIsLoading(false);
    }
  };

  // Hàm xử lý khi video đã tải xong
  const handleLoaded = () => {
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
      {/* Hiển thị LoadingFullSize khi đang tải */}
      {isLoading && <LoadingFullSize />}

      {/* Hiển thị Video nếu videoSrc tồn tại và không đang tải */}
      {!isLoading && videoSrc ? (
        <video
          src={videoSrc}
          controls={isEditMode ? false : controls}
          autoPlay={isEditMode ? false : autoPlay}
          playsInline={isEditMode ? false : autoPlay}
          loop={loop}
          muted={autoPlay ? true : muted}
          style={{
            objectFit: objectFit || "cover",
            width: "100%",
            height: "100%",
          }}
          onError={handleError} // Xử lý lỗi khi video không tải được
          onLoadedData={handleLoaded} // Đặt isLoading thành false khi video đã tải xong
          className="w-full h-full"
          preload={priority ? "auto" : "metadata"}
        >
          Your browser does not support the video tag.
        </video>
      ) : !isLoading && error ? (
        // Hiển thị thông báo lỗi với biểu tượng
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-500">
          <FaExclamationTriangle className="text-4xl mb-2" />
          <span className="text-sm">{error}</span>
        </div>
      ) : (
        // Hiển thị thông báo không có video với biểu tượng
        !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
            <FaVideo className="text-4xl mb-2" />
            <span className="text-sm">Không có video có sẵn</span>
          </div>
        )
      )}
    </div>
  );
};

export default VideoRenderer;
