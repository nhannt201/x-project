import { PageParams } from "@/types/page";
import strapiApi from "../lib/strapiApi";
import { LayoutResponsive } from "@/types/layout";
import { delKey } from "@/lib/redis";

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
  const key = `projects:${post.project}`;
  const response = await strapiApi.post("/page-layouts", { data: post });
  await delKey(key);
  return response.data;
};

export const updatePage = async (
  id: string,
  projectId: string,
  post: {
    title?: string;
    description?: string;
    config?: object;
    data?: LayoutResponsive;
    is_deleted?: boolean;
  },
) => {
  const key = `projects:${projectId}`;
  const response = await strapiApi.put(`/page-layouts/${id}`, {
    data: post,
  });
  await delKey(key);
  return response.data;
};
