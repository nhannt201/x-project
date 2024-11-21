"use server";
import strapiApi from "../lib/strapiApi";
import { ComponentType, ReuseComponent } from "@/types/layout";
import { StrapiResponse } from "@/types/strapi";
import { cookies } from "next/headers";
import { delKey, getKey, setKey } from "@/lib/redis";

export const getReuseComponents = async (
  userId: number,
): Promise<StrapiResponse<ReuseComponent> | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const key = `user:${token}:components`;

  const cachedData = await getKey(key);
  if (cachedData) {
    const reuseData = JSON.parse(cachedData);
    return reuseData as StrapiResponse<ReuseComponent>;
  }

  const response = await strapiApi.get("/components", {
    params: {
      filters: {
        users_permissions_user: userId,
        is_deleted: false,
      },
    },
  });

  const data = response.data;
  await setKey(key, data);

  return data;
};

export const createReuseComponent = async (post: {
  userId: number;
  config: ComponentType;
}) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }
  const key = `user:${token}:components`;

  const response = await strapiApi.post("/components", {
    data: {
      config: post.config,
      name: post.config.name,
      users_permissions_user: post.userId,
    },
  });
  await delKey(key);
  return response.data;
};

export const updateReuseComponent = async (post: {
  reuseId?: string;
  name?: string;
  isDeleted?: boolean;
}) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }
  const key = `user:${token}:components`;
  const { reuseId, isDeleted = false, name } = post;
  const response = await strapiApi.put(`/components/${reuseId}`, {
    data: {
      name,
      is_deleted: isDeleted,
    },
  });
  await delKey(key);
  return response.data;
};
