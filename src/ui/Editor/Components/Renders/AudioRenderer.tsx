import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { RenderComponentProps } from "@/types/editor";
import { AudioType } from "@/types/layout";
import _isEmpty from "lodash/isEmpty";
import { getSignedUrlForPrivateFile } from "@/services/s3Services";

const AudioRenderer: React.FC<RenderComponentProps> = ({
  data,
  baseCDNUrl,
  isEditMode = false,
}) => {
  const {
    hashName,
    borderColor,
    borderThickness,
    customWidth,
    customHeight,
    borderRadius,
    controls,
    autoPlay,
    loop,
    muted,
    priority,
  } = data as AudioType;

  // Xác định kích thước width và height
  const width =
    customWidth === "auto" || customWidth === undefined
      ? "100%"
      : `${customWidth}px`;
  const height =
    customHeight === "auto" || customHeight === undefined
      ? "50px" // Chiều cao mặc định cho audio
      : `${customHeight}px`;

  // Trạng thái cho audioPath, lỗi và loading
  const [audioPathState, setAudioPathState] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!baseCDNUrl);
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3; // Số lần thử lại tối đa
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isAudioPlayed = useRef(false); // Đảm bảo chỉ phát một lần

  useEffect(() => {
    if (isEditMode) return;

    const handleUserInteraction = () => {
      if (audioRef.current && !isAudioPlayed.current) {
        audioRef.current.play().catch((error) => {});
        isAudioPlayed.current = true;
      }
    };

    window.addEventListener("mousedown", handleUserInteraction);
    window.addEventListener("keydown", handleUserInteraction);
    window.addEventListener("touchstart", handleUserInteraction);

    return () => {
      window.removeEventListener("mousedown", handleUserInteraction);
      window.removeEventListener("touchstart", handleUserInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
    };
  }, []);

  // Tính toán audioPath nếu baseCDNUrl được cung cấp
  const audioPath = useMemo(() => {
    if (baseCDNUrl) {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        return `${baseCDNUrl}/${hashName}`;
      }
      return null;
    }
    return audioPathState;
  }, [baseCDNUrl, hashName, audioPathState]);

  // Hàm fetchAudioPath được định nghĩa với useCallback để có thể gọi lại từ handleError
  const fetchAudioPath = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!(_isEmpty(hashName) || hashName === undefined)) {
        // Lấy URL đã ký từ S3 nếu có hashName
        const signedUrl = await getSignedUrlForPrivateFile(hashName);
        setAudioPathState(signedUrl);
      } else {
        // Không có hashName, không có audioPath
        setAudioPathState(null);
      }
    } catch {
      // Xử lý lỗi khi không thể lấy audioPath
      setError("Không thể tải audio.");
      setAudioPathState(null);
    } finally {
      setIsLoading(false);
    }
  }, [hashName]);

  // Sử dụng useEffect chỉ khi không có baseCDNUrl
  useEffect(() => {
    if (!baseCDNUrl) {
      fetchAudioPath();
    }
  }, [baseCDNUrl, fetchAudioPath]);

  // Hàm xử lý lỗi khi audio không tải được
  const handleError = () => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      fetchAudioPath();
    } else {
      setError("Không thể tải audio sau nhiều lần thử.");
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
      {/* Hiển thị skeleton loading khi đang tải */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
      )}

      {/* Hiển thị Audio nếu audioPath tồn tại và không đang tải */}
      {!isLoading && audioPath ? (
        <audio
          src={audioPath}
          ref={audioRef}
          controls={controls}
          autoPlay={isEditMode ? false : autoPlay}
          loop={loop}
          muted={muted}
          style={{ width: "100%", height: "100%" }}
          onError={handleError} // Xử lý lỗi khi audio không tải được
          className="w-full h-full"
          preload={priority ? "auto" : "metadata"}
        >
          Your browser does not support the audio element.
        </audio>
      ) : !isLoading && error ? (
        // Hiển thị thông báo lỗi nếu có lỗi
        <span className="flex items-center justify-center w-full h-full text-red-500 text-sm">
          {error}
        </span>
      ) : (
        // Hiển thị thông báo không có audio nếu không có audioPath
        !isLoading && (
          <span className="flex items-center justify-center w-full h-full text-gray-500 text-sm">
            Không có audio có sẵn
          </span>
        )
      )}
    </div>
  );
};

export default AudioRenderer;
