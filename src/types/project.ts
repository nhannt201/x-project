import { Page } from "./page";
import { ImageData } from "@/types/strapi";
import { OpenGraphType } from "next/dist/lib/metadata/types/opengraph-types";

export interface Project {
  id: number;
  documentId: string;
  name: string;
  subdomain: string;
  domain: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  page_layouts: Page[];
  default_page: Page;
  locale: null | string;
  cover: ImageData | null;
  is_published: boolean;
  favicon: ImageData | Partial<ImageData> | null;
  type: OpenGraphType;
  config: ProjectConfig;
  gtmId?: string;
}

export type ProjectConfig = {
  restrict_to_custom_domain: boolean;
  is_show_search_engine: boolean;
  is_show_site_name_in_title: boolean;
};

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
  publishedAt: string | null;
  subdomain: string;
  updatedAt: string;
  default_page: {
    documentId: string;
  };
  cover: string;
  coverId?: number;
  is_published?: boolean;
};
