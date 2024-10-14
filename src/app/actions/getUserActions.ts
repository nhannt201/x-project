// src/app/actions/getUserActions.ts

"use server";

import axios from "axios";
import { cookies } from "next/headers";

interface User {
  id: string;
  email: string;
  username?: string;
}

export const getUser = async (): Promise<User | null> => {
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

    const user: User = userResponse.data;

    return user;
  } catch (error: any) {
    console.error(
      "Error fetching user:",
      error.response?.data || error.message
    );
    return null;
  }
};
