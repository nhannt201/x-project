import { PageParams } from "@/types/page";
import strapiApi from "../lib/strapiApi";
import { LayoutResponsive } from "@/types/layout";

export const getPages = async (params?: PageParams) => {
  const response = await strapiApi.get("/page-layouts", { params });
  return response.data;
};

export const getPage = async (pageId: string) => {
  const response = await strapiApi.get(`/page-layouts/${pageId}`);
  return response.data;
};

export const createPage = async (post: {
  title: string;
  path: string;
  description: string;
  project: string;
  config: object;
  data: LayoutResponsive;
}) => {
  const response = await strapiApi.post("/page-layouts", { data: post });
  return response.data;
};

export const updatePage = async (
  id: string,
  post: {
    title?: string;
    description?: string;
    config?: object;
    data?: LayoutResponsive;
    is_deleted?: boolean;
  },
) => {
  const response = await strapiApi.put(`/page-layouts/${id}`, {
    data: post,
  });
  return response.data;
};

export const deletePage = async (pageId: string) => {
  const response = await strapiApi.delete(`/page-layouts/${pageId}`);
  return response.data;
};
