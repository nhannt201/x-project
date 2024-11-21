"use server";
import strapiApi from "../lib/strapiApi";
import { getKey, setKey } from "@/lib/redis";
import { StrapiResponse } from "@/types/strapi";
import { ReuseComponent } from "@/types/layout";

export const getTemplates = async () => {
  const key = `templates`;

  const cachedData = await getKey(key);
  if (cachedData) {
    const reuseData = JSON.parse(cachedData);
    return reuseData as StrapiResponse<ReuseComponent>;
  }

  const response = await strapiApi.get("/templates");

  const data = response.data;
  await setKey(key, data, 3600 * 24);

  return data;
};
