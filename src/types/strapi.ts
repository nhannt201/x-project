  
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