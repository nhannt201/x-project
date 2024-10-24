/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { StrapiParams } from "@/types/strapi";
import strapiApi from "../utils/strapiApi";

import { UserInfo, UserResponseData } from "@/types/user";
import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

interface ErrorResponse {
  status: number;
  name: string;
  message: string;
  details: Record<string, any>;
}

export const getUser = async (): Promise<UserResponseData | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    // Fetch user data from Strapi using Strapi's JWT
    const userResponse = await axios.get(
      `${process.env.STRAPI_API_URL}/api/users/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const user: UserResponseData = userResponse.data;

    return user;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      console.error(
        "Error fetching user:",
        axiosError.response?.data || axiosError.message
      );

      if (axiosError.response?.status === 401) {
        // Chuyển hướng đến trang block nếu lỗi 401
        redirect("/block");
      }
    } else {
      // Xử lý các lỗi không phải của Axios
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const getUserParams = async (
  userId: number,
  params?: StrapiParams
): Promise<UserResponseData | null> => {
  try {
    // Fetch user data from Strapi using Strapi's JWT
    const userResponse = await strapiApi.get(`/users/${userId}`, { params });
    const user: UserResponseData = userResponse.data;

    return user;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      console.error(
        "Error fetching user:",
        axiosError.response?.data || axiosError.message
      );

      if (axiosError.response?.status === 401) {
        // Chuyển hướng đến trang block nếu lỗi 401
        redirect("/block");
      }
    } else {
      // Xử lý các lỗi không phải của Axios
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const updateUser = async (userId: number, userInfo: UserInfo) => {
  try {
    const response = await strapiApi.put(`/users/${userId}`, {
      user_info: userInfo,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      console.error(
        "Error fetching user:",
        axiosError.response?.data || axiosError.message
      );

      if (axiosError.response?.status === 401) {
        // Chuyển hướng đến trang block nếu lỗi 401
        redirect("/block");
      }
    } else {
      // Xử lý các lỗi không phải của Axios
      console.error("Unexpected error:", error);
    }
    return null;
  }
};

export const getAmountByUser = async () => {
  const response = await strapiApi.get(`/payment-gmail-token`);
  return response.data;
};
