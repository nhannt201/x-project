export interface Project {
  id: number;
  documentId: string;
  name: string;
  subdomain: string;
  domain: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: null | string;
}

export interface ProjectParams {
  filters?: {
    title?: {
      $contains?: string;
    };
    category?: string[];
    subdomain?: {
      $eq: string;
    };
  };
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}
