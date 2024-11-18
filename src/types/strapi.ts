// Interface để định nghĩa các bộ lọc
export interface Filter {
  [key: string]: unknown;
}

// Interface cho các tùy chọn populate
export interface PopulateOptions {
  populate?:
    | string
    | PopulateOptions
    | Array<string | PopulateOptions>
    | { [key: string]: boolean | PopulateOptions };
  filters?: Filter;
  fields?: string[];
}

// Kiểu hợp nhất cho Populate
export type Populate =
  | string
  | {
      [key: string]: PopulateOptions | boolean;
    };

export interface StrapiParams {
  fields?: string[];
  filters?: Filter;
  sort?: {
    [field: string]: "asc" | "desc";
  }[];
  pagination?: {
    page?: number;
    pageSize?: number;
  };
  populate?: Populate;
}

export interface StrapiResponse<T> {
  data: T[];
  meta: StrapiPaginationMeta;
}

export interface StrapiPaginationMeta {
  pagination: {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
  };
}

interface ImageFormat {
  ext: string;
  url: string;
  hash: string;
  mime: string;
  name: string;
  path: string | null;
  size: number;
  width: number;
  height: number;
  sizeInBytes: number;
}

export interface Formats {
  large: ImageFormat;
  small: ImageFormat;
  medium: ImageFormat;
  thumbnail: ImageFormat;
}

export type ImageData = {
  formats: Formats;
} & UploadedFileData;

export interface UploadedFileData {
  id: number;
  documentId: string;
  name: string;
  alternativeText: string | null;
  caption: string | null;
  width: number;
  height: number;
  hash: string;
  ext: string;
  mime: string;
  size: number;
  url: string;
  previewUrl: string | null;
  provider: string;
  provider_metadata: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string | null;
  formats?: Formats;
}
