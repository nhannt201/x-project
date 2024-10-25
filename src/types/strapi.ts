// Interface để định nghĩa các bộ lọc
export interface Filter {
  [key: string]: unknown;
}

// Interface cho các tùy chọn populate
export interface PopulateOptions {
  populate?: string | PopulateOptions | Array<string | PopulateOptions>;
  filters?: Filter;
  fields?: string[];
}

// Kiểu hợp nhất cho Populate
export type Populate =
  | string
  | {
      [key: string]: PopulateOptions;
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
