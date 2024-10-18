interface Filter {
  [field: string]: {
    [operator: string]: string | number | boolean;
  };
}

interface Populate {
  fields?: string[];
  filters?: Filter;
  populate?: {
    [key: string]: Populate | string; // Cho phép populate sâu hơn với kiểu `Populate` hoặc lấy tất cả '*'
  };
}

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
  populate?:
    | string
    | {
        [key: string]: Populate | string; // `populate` cho phép các trường đơn giản hoặc populate sâu hơn
      };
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
