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
  isPublished?: boolean;
}

export interface ProjectParams {
  filters?: {
    [key: string]: string | object | unknown;
  };
  populate?: object | object[] | string | string[];
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}
