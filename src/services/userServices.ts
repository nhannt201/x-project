"use server";
import { StrapiParams } from "@/types/strapi";
import strapiApi from "../lib/strapiApi";

import { UserInfo, UserMediaUpdate, UserResponseData } from "@/types/user";
import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import _pick from "lodash/pick";
import { getKey, setKey, delAll } from "@/lib/redis";
import dayjs from "dayjs";
import { cancelPlanAction } from "@/app/actions/usersActions";
import { sendEmailExpiration } from "@/services/mailServices";

interface ErrorResponse {
  status: number;
  name: string;
  message: string;
  details: Record<string, unknown>;
}
export const deleteUserCache = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }
  const pattern = `user:${token}:*`;
  await delAll(pattern);
};

export const getUserBasics = async (): Promise<UserResponseData | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }
  const key = `user:${token}:basics`;
  try {
    const cachedData = await getKey(key);
    if (cachedData) {
      const user = JSON.parse(cachedData);
      return user as UserResponseData;
    }

    const params = {
      populate: {
        uploaded_media: true,
        plan_upgrade: true,
      },
    };

    // Fetch user data from Strapi using Strapi's JWT
    const userResponse = await axios.get(
      `${process.env.STRAPI_API_URL}/api/users/me`,
      {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const user: UserResponseData = userResponse.data;
    const pickData = _pick(user, [
      "id",
      "documentId",
      "user_info",
      "email",
      "projects",
      "history_payments",
      "uploaded_media",
      "total_media_sizes",
      "plan_upgrade",
      "expiration_date",
      "start_plan_date",
    ]) as UserResponseData;

    await setKey(key, pickData);
    return pickData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;
      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const getUser = async (): Promise<UserResponseData | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const key = `user:${token}:full`;
  try {
    const cachedData = await getKey(key);
    if (cachedData) {
      const user = JSON.parse(cachedData);
      const userRepo = user as UserResponseData;
      await validPlanUpgrade(userRepo);
      return userRepo;
    }

    const userResponse = await axios.get(
      `${process.env.STRAPI_API_URL}/api/users/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    const user: UserResponseData = userResponse.data;
    await validPlanUpgrade(user);
    await setKey(key, user);
    return user;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const getUserParams = async (
  userId: number,
  params?: StrapiParams,
): Promise<UserResponseData | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const key = `user:${token}:params:${JSON.stringify(params)}`;
  try {
    const cachedData = await getKey(key);
    if (cachedData) {
      const user = JSON.parse(cachedData);
      const userRepo = user as UserResponseData;
      await validPlanUpgrade(userRepo);
      return userRepo;
    }
    const userResponse = await strapiApi.get(`/users/${userId}`, { params });
    const user: UserResponseData = userResponse.data;
    await validPlanUpgrade(user);
    await setKey(key, user);
    return user;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const updateUserInfo = async (userId: number, userInfo: UserInfo) => {
  try {
    const response = await strapiApi.put(`/users/${userId}`, {
      user_info: userInfo,
    });
    await deleteUserCache();
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const updateUserMedia = async (
  userId: number,
  userMedia: UserMediaUpdate,
) => {
  try {
    const response = await strapiApi.put(`/users/${userId}`, {
      ...userMedia,
    });
    await deleteUserCache();
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const updateUserPlan = async (
  userId: number,
  userData: {
    plan_upgrade: number;
    expiration_date: string;
    start_plan_date: string;
  },
) => {
  try {
    const response = await strapiApi.put(`/users/${userId}`, {
      ...userData,
    });
    await deleteUserCache();
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.status === 401) {
        redirect("/block");
      }
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const validPlanUpgrade = async (user: UserResponseData) => {
  if (!user.plan_upgrade || !user.expiration_date) return;

  if (
    dayjs().isAfter(dayjs(user.expiration_date)) &&
    user.plan_upgrade?.code !== "free"
  ) {
    await cancelPlanAction();
  }
};

// for cronjob
export async function cronUserExpirationPlan() {
  const params = {
    fields: ["expiration_date", "email"],
    populate: {
      plan_upgrade: true,
    },
    filters: {
      plan_upgrade: {
        code: {
          $ne: "free",
        },
      },
    },
  };
  const userRepo = await strapiApi.get(`/users`, { params });
  const userData = userRepo.data as UserResponseData[];

  const filteredData = userData.filter((u) => u.expiration_date !== null);
  try {
    console.log("Đang tiến hành kiểm tra các gói nâng cấp sắp hết hạn...");
    const emailPromises = filteredData.map((item) =>
      sendEmailExpiration(
        item.email,
        item.expiration_date as string,
        item.plan_upgrade,
      ),
    );
    await Promise.all(emailPromises);
    console.log(
      "Quá trình kiểm tra hoàn tất. Cron đã chuyển về trạng thái ngủ cho đến ngày tiếp theo.",
    );
  } catch (error) {
    console.log("Lỗi khi gửi email:", error);
  }
}
