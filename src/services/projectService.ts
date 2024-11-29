"use server";
import { Project, ProjectParams } from "@/types/project";
import strapiApi from "../lib/strapiApi";
import { notFound } from "next/navigation";
import { AxiosError } from "axios";
import { delAll, delKey, getKey, setKey } from "@/lib/redis";
import { cookies } from "next/headers";
import { DEFAULT_PROJECT_CONFIG } from "@/utils/constant";
import { deleteUserCache } from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";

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
  params?: StrapiParams,
  status: boolean = false,
) => {
  try {
    const key = `projects:${id}:${JSON.stringify(params)}`;
    const cachedData = await getKey(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const response = await strapiApi.get(
      `/projects/${id}?status=${status ? "published" : "draft"}`,
      {
        params,
      },
    );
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
  type: string;
}) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const pattern = `user:${token}:*`;
  const response = await strapiApi.post("/projects", {
    data: { ...post, config: DEFAULT_PROJECT_CONFIG },
  });
  await delAll(pattern);
  return response.data;
};

export const updateProject = async (
  id: string,
  post: {
    name?: string;
    subdomain?: string;
    domain?: string;
    page_layouts?: { connect?: string | string[] } | string[];
    default_page?: { connect?: string };
    cover?: number | string | null;
    is_deleted?: boolean;
    is_published?: boolean;
    is_draft?: boolean;
    type?: string;
    gtmId?: string;
  },
): Promise<Project | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const keyProject = `projects:${id}*`;
  const response = await strapiApi.put(`/projects/${id}`, {
    data: post,
  });
  const {
    data: { subdomain, domain },
  } = response.data;
  await delAll(keyProject);
  if (subdomain) {
    await delKey(`projects:${subdomain}`);
  }
  if (domain) {
    await delKey(`projects:${domain}`);
  }
  await deleteUserCache();

  return response.data;
};
