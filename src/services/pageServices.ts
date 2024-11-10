import { PageParams } from "@/types/page";
import strapiApi from "../lib/strapiApi";
import { LayoutResponsive } from "@/types/layout";
import { delKey } from "@/lib/redis";
import { PageSettings } from "@/types/settings";

export const getPages = async (params?: PageParams) => {
  const response = await strapiApi.get("/page-layouts", { params });
  return response.data;
};

export const getPage = async (pageId: string) => {
  const response = await strapiApi.get(`/page-layouts/${pageId}`);
  return response.data;
};

export const createPage = async (post: {
  project: string;
  config: PageSettings;
  data: LayoutResponsive;
}) => {
  const key = `projects:${post.project}`;
  const response = await strapiApi.post("/page-layouts?status=draft", {
    data: post,
  });
  await delKey(key);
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
  const key = `projects:${projectId}`;
  const response = await strapiApi.put(`/page-layouts/${id}?status=${status}`, {
    data: {
      is_draft: status === "draft",
      ...post,
    },
  });
  await delKey(key);
  return response.data;
};
