"use server";
import strapiApi from "../lib/strapiApi";
import { LayoutResponsive } from "@/types/layout";
import { delAll, delKey, getKey, setKey } from "@/lib/redis";
import { PageSettings } from "@/types/settings";
import { StrapiParams } from "@/types/strapi";
import { checkUrl } from "@/utils/commonUltils";

export const getPage = async (pageId: string, params?: StrapiParams) => {
  const cacheKey = `page:${pageId}:params:${JSON.stringify(params)}`;
  const cachedData = await getKey(cacheKey);

  if (cachedData) {
    return JSON.parse(cachedData);
  }

  const response = await strapiApi.get(`/page-layouts/${pageId}?status=draft`, {
    params,
  });

  const data = response.data;
  await setKey(cacheKey, data);
  return data;
};

export const createPage = async (post: {
  project: string;
  config: PageSettings;
  data: LayoutResponsive;
}) => {
  const key = `projects:${post.project}*`;
  const response = await strapiApi.post("/page-layouts?status=draft", {
    data: post,
  });
  await delAll(key);
  return response.data;
};

export const updatePage = async (
  id: string,
  projectId: string,
  post: {
    config?: PageSettings;
    data?: LayoutResponsive;
    is_deleted?: boolean;
    is_published?: boolean;
    is_draft?: boolean;
  },
  status: "published" | "draft" = "draft",
) => {
  const keyProject = `projects:${projectId}*`;
  const keyPage = `page:${id}:params:*}`;

  const pageData = await getPage(id);

  const { config: oldConfig } = pageData.data;
  const response = await strapiApi.put(`/page-layouts/${id}?status=${status}`, {
    data: {
      is_draft: status === "draft",
      ...post,
      config: {
        ...oldConfig,
        ...post.config,
      },
    },
  });
  await delAll(keyProject);
  await delAll(keyPage);
  return response.data;
};
