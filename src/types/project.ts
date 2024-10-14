import { Page } from "./page";

export interface Project {
  id: number;
  documentId: string;
  name: string;
  subdomain: string;
  domain: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  page_layouts: Page[];
  default_page: Page;
  locale: null | string;
  cover: string | null;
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
  populate?: object | object[] | string | string[];
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}
