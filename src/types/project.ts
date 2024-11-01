import { Page } from "./page";
import { ImageData } from "@/types/strapi";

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
  cover: ImageData | null;
}

export interface ProjectParams {
  filters?: {
    [key: string]: string | object | unknown;
    domain?: {
      $eq?: string;
    };
    subdomain?: {
      $eq?: string;
    };
  };
  populate?: object | object[] | string | string[];
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}

export type ListProject = {
  documentId: string;
  domain?: string | null;
  name: string;
  createdAt: string;
  publishedAt: string;
  subdomain: string;
  updatedAt: string;
  default_page: {
    documentId: string;
  };
  cover: string;
  isPublished?: boolean;
};
