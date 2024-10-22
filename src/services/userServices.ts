/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { StrapiParams } from "@/types/strapi";
import strapiApi from "../utils/strapiApi";

import { UserInfo, UserResponseData } from "@/types/user";
import axios from "axios";
import { cookies } from "next/headers";

export const getUser = async (): Promise<UserResponseData | null> => {
  const cookieStore = cookies();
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
  } catch (error: any) {
    console.error(
      "Error fetching user:",
      error.response?.data || error.message
    );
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
  } catch (error: any) {
    console.error(
      "Error fetching user:",
      error.response?.data || error.message
    );
    return null;
  }
};

export const updateUser = async (userId: number, userInfo: UserInfo) => {
  try {
    const response = await strapiApi.put(`/users/${userId}`, {
      user_info: userInfo,
    });
    return response.data;
  } catch (error: any) {
    console.error("Error updaing user:", error.response?.data || error.message);
    return null;
  }
};

export const getAmountByUser = async () => {
  const response = await strapiApi.get(`/payment-gmail-token`);
  return response.data;
};
