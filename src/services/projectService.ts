import { ProjectParams } from "@/types/project";
import strapiApi from "../lib/strapiApi";
import { notFound } from "next/navigation";
import { AxiosError } from "axios";

export const getProjects = async (params?: ProjectParams) => {
  const response = await strapiApi.get("/projects", { params });
  return response.data;
};

export const getProject = async (
  id: string | string[],
  params?: ProjectParams,
) => {
  try {
    const response = await strapiApi.get(`/projects/${id}`, { params });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.response?.status === 404) {
        notFound();
      } else {
        throw error;
      }
    } else {
      throw error;
    }
  }
};

export const createProject = async (post: {
  name: string;
  subdomain: string;
  users_permissions_user: string | null | number;
}) => {
  const response = await strapiApi.post("/projects", { data: post });
  return response.data;
};

export const updateProject = async (
  id: string,
  post: {
    name?: string;
    subdomain?: string;
    domain?: string;
    page_layouts?: string[];
    default_page?: string;
    cover?: number | string | null;
    is_deleted?: boolean;
  },
) => {
  const response = await strapiApi.put(`/projects/${id}`, { data: post });
  return response.data;
};

export const deleteProject = async (id: number) => {
  const response = await strapiApi.delete(`/projects/${id}`);
  return response.data;
};
