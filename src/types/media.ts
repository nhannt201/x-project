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
