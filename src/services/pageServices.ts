import { PageParams } from "@/types/page";
import axios from "../utils/strapiApi";
import { LayoutResponsive } from "@/types/layout";

export const getPages = async (params?: PageParams) => {
  const response = await axios.get("/page-layouts", { params });
  return response.data;
};

export const getPage = async (pageId: string) => {
  const response = await axios.get(`/page-layouts/${pageId}`);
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
  const response = await axios.post("/page-layouts", { data: post });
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
  }
) => {
  const response = await axios.put(`/page-layouts/${id}`, {
    data: post,
  });
  return response.data;
};

export const deletePage = async (pageId: string) => {
  const response = await axios.delete(`/page-layouts/${pageId}`);
  return response.data;
};
