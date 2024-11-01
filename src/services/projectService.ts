import { ProjectParams } from "@/types/project";
import strapiApi from "../lib/strapiApi";
import { notFound } from "next/navigation";
import { AxiosError } from "axios";
import { delAll, delKey, getKey, setKey } from "@/lib/redis";
import { cookies } from "next/headers";

export const getProjects = async (params?: ProjectParams) => {
  const { domain, subdomain, is_deleted } = params?.filters || {};
  const domainName = domain?.$eq ?? subdomain?.$eq;
  const key = `projects:${domainName}`;

  // chi cache o subdomain handler
  if (is_deleted) {
    const cachedData = await getKey(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
  }

  const response = await strapiApi.get("/projects", { params });
  const data = response.data;
  if (is_deleted) await setKey(key, data);
  return data;
};

export const getProject = async (
  id: string | string[],
  params?: ProjectParams,
) => {
  try {
    const key = `projects:${id}`;
    const cachedData = await getKey(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const response = await strapiApi.get(`/projects/${id}`, { params });
    const data = response.data;
    await setKey(key, data);
    return data;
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
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const pattern = `user:${token}:*`;
  const response = await strapiApi.post("/projects", { data: post });
  await delAll(pattern);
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
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const key = `projects:${id}`;
  const pattern = `user:${token}:*`;
  const response = await strapiApi.put(`/projects/${id}`, { data: post });
  await delKey(key);
  await delAll(pattern);
  return response.data;
};

// export const deleteProject = async (id: number) => {
//   const response = await strapiApi.delete(`/projects/${id}`);
//   return response.data;
// };
