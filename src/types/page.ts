import { Project } from "./project";

export interface Page {
  id: number;
  documentId: string;
  title: string;
  path: string | null;
  alignment: string;
  description: string;
  pageConfig: object;
  layoutConfig: object;
  project: Project | null;
  category: object | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: null | string;
}

// export interface PageParams {
//   filters?: {
//     title?: {
//       $contains?: string;
//     };
//     category?: string[];
//     subdomain?: {
//       $eq: string;
//     };
//   };
//   sort?: string;
//   pagination?: {
//     page?: number;
//     pageSize?: number;
//   };
// }
