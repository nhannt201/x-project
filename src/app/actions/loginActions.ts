// src/app/actions/loginActions.ts

"use server";

import axios from "axios";
import { cookies } from "next/headers";

interface LoginForm {
  email: string;
  password: string;
}

export const loginUser = async (form: LoginForm) => {
  try {
    // Call Strapi login API
    const response = await axios.post(
      `${process.env.STRAPI_API_URL}/api/auth/local`,
      {
        identifier: form.email,
        password: form.password,
      }
    );

    const { jwt: strapiToken, user } = response.data;

    // Check if email is confirmed
    if (!user.confirmed) {
      throw new Error("Please confirm your email before logging in.");
    }

    // Set HttpOnly cookie with Strapi's JWT
    cookies().set({
      name: "token",
      value: strapiToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: "strict",
    });

    return { user };
  } catch (error: any) {
    console.error(error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message || error.message || "Login failed."
    );
  }
};
