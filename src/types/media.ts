export type PexelsImages = {
  id: number | string;
  src: { medium: string; large2x: string; [key: string]: unknown };
  width: number;
  height: number;
  [key: string]: unknown;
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
  [key: string]: unknown;
};

// New types for videos
export interface PexelsVideoFile {
  id: number;
  preview: string; // video.image
  full: string; // video_files[].link
  width: number;
  height: number;
  duration: number;
  photographer: string; // user.name
  url: string; // video.url
}

export interface PexelsVideosResponse {
  page: number;
  per_page: number;
  total_results: number;
  url: string;
  videos: PexelsVideoFile[];
}

export type MediaType = {
  id: number;
  alternativeText: string | null;
  caption: string | null;
  url: string;
  hashName: string;
  thumbnail: string | undefined;
  name: string;
  type: string;
  isPublic: boolean;
};

export type MyMediaType = {
  media: MediaType[];
  total_media_sizes: number;
};
