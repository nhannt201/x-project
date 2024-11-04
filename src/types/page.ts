import { LayoutResponsive } from "./layout";
import { Project } from "./project";
import { PageSettings } from "./settings";

export interface Page {
  id: number;
  documentId: string;
  config: PageSettings;
  data: LayoutResponsive;
  project: Project | null;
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
    config?: {
      path?: {
        $eq?: string;
      };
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
