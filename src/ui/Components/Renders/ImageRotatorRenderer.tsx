// components/ImageRotatorRenderer.tsx

import React, { useEffect, useState, useCallback } from "react";
import { RenderComponentProps } from "@/types/editor";
import { ImageRotatorType, ImageType } from "@/types/layout";
import styled from "styled-components";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { FaExclamationTriangle, FaImage } from "react-icons/fa";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize"; // Đảm bảo đường dẫn đúng
import { getTempMediaUrlFromKey } from "@/actions/mediaActions";

const Container = styled.div`
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const StyledImageWrapper = styled(motion.div)<{
  objectFit: string;
  borderRadius: number;
  borderColor: string;
  borderThickness: number;
  backgroundColor: string;
}>`
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: ${({ borderRadius }) => `${borderRadius}px`};
  border: ${({ borderThickness, borderColor }) =>
    `${borderThickness}px solid ${borderColor}`};
  background-color: ${({ backgroundColor }) =>
    backgroundColor || "transparent"};
  overflow: hidden;
`;

const getAnimationVariants = (
  effect: ImageRotatorType["transitionEffect"],
  xDistance: number,
  yDistance: number,
) => {
  switch (effect) {
    case "slide-up":
      return {
        initial: { opacity: 0, y: yDistance },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -yDistance },
      };
    case "slide-down":
      return {
        initial: { opacity: 0, y: -yDistance },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: yDistance },
      };
    case "slide-left":
      return {
        initial: { opacity: 0, x: xDistance },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -xDistance },
      };
    case "slide-right":
      return {
        initial: { opacity: 0, x: -xDistance },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: xDistance },
      };
    case "fade":
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
  }
};

const ImageRotatorRenderer: React.FC<RenderComponentProps> = ({
  data,
  isEditMode,
  baseCDNUrl, // Đảm bảo baseCDNUrl được truyền vào từ props
}) => {
  const {
    images = [],
    interval = 2,
    transitionEffect = "fade",
    transitionDuration = 1,
    xDistance = 50,
    yDistance = 50,
    loop = true,
  } = data as ImageRotatorType;

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const maxRetries = 3;

  const fetchImagePath = useCallback(
    async (image: ImageType) => {
      try {
        if (image.hashName && baseCDNUrl) {
          // Nếu có cả hashName và baseCDNUrl, sử dụng baseCDNUrl + hashName
          return `${baseCDNUrl}/${image.hashName}`;
        } else if (image.hashName) {
          // Nếu chỉ có hashName, sử dụng getTempMediaUrlFromKey
          const signedUrl = await getTempMediaUrlFromKey(image.hashName);
          return signedUrl;
        } else if (image.src) {
          return image.src;
        } else {
          return null;
        }
      } catch {
        return null;
      }
    },
    [baseCDNUrl],
  );

  // useEffect để đặt currentIndex về 0 khi isEditMode thay đổi thành true
  useEffect(() => {
    if (isEditMode) {
      setCurrentIndex(0);
    }
  }, [isEditMode]);

  // useEffect để tải imagePath dựa trên currentIndex
  useEffect(() => {
    if (images.length === 0) {
      setImagePath(null);
      return;
    }

    const loadImage = async () => {
      setIsLoading(true);
      setError(null);
      const img = images[currentIndex];
      const path = await fetchImagePath(img);
      if (path) {
        setImagePath(path);
        setIsLoading(false);
      } else {
        setError("Không thể tải hình ảnh.");
        setIsLoading(false);
      }
    };

    loadImage();
  }, [images, currentIndex, fetchImagePath]);

  // useEffect để quản lý việc chuyển đổi ảnh chỉ khi không ở chế độ chỉnh sửa
  useEffect(() => {
    if (isEditMode) return; // Không tự động chuyển đổi khi ở chế độ chỉnh sửa

    if (images.length === 0) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1;
        if (next >= images.length) {
          return loop ? 0 : prev;
        }
        return next;
      });
    }, interval * 1000);

    return () => clearInterval(timer);
  }, [images, interval, loop, isEditMode]);

  // useEffect để đảm bảo currentIndex luôn hợp lệ
  useEffect(() => {
    if (currentIndex >= images.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, images.length]);

  const handleError = () => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      // Retry tải lại hình ảnh
      const img = images[currentIndex];
      fetchImagePath(img).then((path) => {
        if (path) {
          setImagePath(path);
          setError(null);
          setIsLoading(false);
        } else {
          setError("Không thể tải hình ảnh.");
          setIsLoading(false);
        }
      });
    } else {
      setError("Không thể tải hình ảnh sau nhiều lần thử.");
      setIsLoading(false);
    }
  };

  const variants = getAnimationVariants(transitionEffect, xDistance, yDistance);

  const currentImage = images[currentIndex];

  return (
    <Container>
      <AnimatePresence mode="wait">
        {imagePath && !isLoading && !error && (
          <StyledImageWrapper
            key={currentIndex}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: transitionDuration }}
            objectFit={currentImage?.objectFit || "cover"}
            borderRadius={currentImage?.borderRadius || 0}
            borderColor={currentImage?.borderColor || "#000000"}
            borderThickness={currentImage?.borderThickness || 0}
            backgroundColor={currentImage?.backgroundColor || "transparent"}
          >
            <Image
              src={imagePath}
              alt={currentImage?.alt || "Image Rotator"}
              fill
              style={{ objectFit: currentImage?.objectFit || "cover" }}
              sizes="(max-width: 768px) 100vw,
                     (max-width: 1200px) 50vw,
                     33vw"
              priority={currentImage?.priority || false}
              onError={handleError}
              onLoadingComplete={() => setIsLoading(false)}
            />
          </StyledImageWrapper>
        )}

        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: transitionDuration }}
            className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-50"
          >
            <LoadingFullSize />
          </motion.div>
        )}

        {!isLoading && error && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: transitionDuration }}
            className="absolute inset-0 flex flex-col items-center justify-center text-red-500"
          >
            <FaExclamationTriangle className="text-4xl mb-2" />
            <span className="text-sm">{error}</span>
          </motion.div>
        )}

        {!isLoading && !error && !imagePath && (
          <motion.div
            key="no-image"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: transitionDuration }}
            className="absolute inset-0 flex flex-col items-center justify-center text-gray-500"
          >
            <FaImage className="text-4xl mb-2" />
            <span className="text-sm">Không có hình ảnh để hiển thị</span>
          </motion.div>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default ImageRotatorRenderer;
