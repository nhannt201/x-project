"use server";
import strapiApi from "../lib/strapiApi";
import { getKey, setKey } from "@/lib/redis";
import { StrapiResponse } from "@/types/strapi";
import { ReuseComponent } from "@/types/layout";
import { TemplateResponseData } from "@/types/template";

export const getTemplates = async (): Promise<
  StrapiResponse<TemplateResponseData>
> => {
  const key = `templates`;

  const cachedData = await getKey(key);
  if (cachedData) {
    return JSON.parse(cachedData);
  }

  const response = await strapiApi.get("/templates");

  const data = response.data;
  await setKey(key, data, 3600 * 24);

  return data.data;
};
