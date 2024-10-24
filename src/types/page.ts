import { LayoutResponsive } from "./layout";
import { Project } from "./project";
import { LayoutSetting, PageSetting } from "./settings";

export interface Page {
  id: number;
  documentId: string;
  title: string;
  path: string | null;
  alignment: string;
  description: string;
  config: {
    pageSettings: PageSetting;
    layoutSettings: LayoutSetting;
  };
  data: LayoutResponsive;
  project: Project | null;
  category: object | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: null | string;
}

export interface PageParams {
  filters?: {
    title?: {
      $contains?: string;
    };
    path?: {
      $eq: string;
    };
    project?: {
      documentId: string;
    };
    populate?: object | object[] | string | string[];
  };
  sort?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
  };
}
