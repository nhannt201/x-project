import { ImageData } from "@/types/strapi";

export type PexelsImages = {
  id: number | string;
  src: { medium: string; large2x: string; [key: string]: unknown };
  width: number;
  height: number;
};

export type PexelsImagesResponse = {
  photos: PexelsImages[];
  total_results: number;
};

export type PexelsImageFile = {
  id: number | string; // Sử dụng photo.id từ Pexels làm id duy nhất
  preview: string;
  full: string; // URL ảnh đầy đủ
  width: number; // Kích thước gốc của ảnh
  height: number;
};

export type MediaType = {
  id: number;
  alternativeText: string | null;
  caption: string | null;
  url: string;
  thumbnail: string | null | undefined;
  name: string;
  type: string;
};

export type MyMediaType = {
  media: MediaType[];
  total_media_sizes: number;
};
