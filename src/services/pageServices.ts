import { PageParams } from "@/types/page";
import axios from "../utils/strapiApi";
import { ComponentType } from "react";

export const getPages = async (params?: PageParams) => {
  const response = await axios.get("/page-layouts", { params });
  return response.data;
};

export const createPage = async (post: {
  title: string;
  path: string;
  project: string;
  config: object;
  data: unknown[];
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
    data?: ComponentType[];
  }
) => {
  const response = await axios.put(`/page-layouts/${id}`, { data: post });
  return response.data;
};

export const deletePage = async (id: string) => {
  const response = await axios.delete(`/page-layouts/${id}`);
  return response.data;
};
