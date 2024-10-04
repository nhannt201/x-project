import { ProjectParams } from "@/types/project";
import axios from "../utils/strapiApi";

export const getPages = async (params?: ProjectParams) => {
  const response = await axios.get("/page-layouts", { params });
  return response.data;
};

export const createPage = async (post: {
  title: string;
  path: string;
  project: number;
  pageConfig: object;
  layoutConfig: object;
}) => {
  const response = await axios.post("/page-layouts", { data: post });
  return response.data;
};

export const updatePage = async (
  id: number,
  post: { title: string; content: string }
) => {
  const response = await axios.put(`/page-layouts/${id}`, { data: post });
  return response.data;
};

export const deletePage = async (id: number) => {
  const response = await axios.delete(`/page-layouts/${id}`);
  return response.data;
};
