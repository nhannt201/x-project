import "server-only";
import { getKey, setKey } from "@/lib/redis";
import strapiApi from "@/lib/strapiApi";
import { AxiosError } from "axios";
import { notFound } from "next/navigation";
import { PlanUpgradeResponse } from "@/types/user";
import { StrapiResponse } from "@/types/strapi";

export const getPlans = async (): Promise<
  StrapiResponse<PlanUpgradeResponse>
> => {
  try {
    const key = `plans:upgrade`;
    const cachedData = await getKey(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const response = await strapiApi.get(`/plan-upgrades`, {
      params: {
        filters: {
          is_default: {
            $eq: true,
          },
        },
      },
    });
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
