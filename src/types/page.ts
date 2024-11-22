import { LayoutResponsive } from "./layout";
import { Project } from "./project";
import { PageSettings } from "./settings";
import { ImageData } from "@/types/strapi";

export interface Page {
  id: number;
  documentId: string;
  config: PageSettings;
  data: LayoutResponsive;
  project: Project | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  locale: null | string;
  is_published: boolean;
  is_draft: boolean;
  thumbnail: ImageData | null;
  avatar: ImageData | null;
}

export interface PageParams {
  filters?: {
    title?: {
      $contains?: string;
    };
    config?: {
      path?: {
        $eq?: string;
      };
    };
    project?: {
      documentId: string;
    };
    populate?: object | object[] | string | string[];
    fields?: string | string[];
  };
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}

export interface PageOption {
  id: string;
  title: string;
  keywords?: string;
  path: string;
  description?: string;
  thumbnailUrl?: string;
  avatarUrl?: string;
  updatedAt: string;
}
