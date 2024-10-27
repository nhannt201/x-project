// src/app/actions/registerActions.ts

"use server";

import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";

interface RegisterForm {
  email: string;
  password: string;
}

// Password validation function
const validatePassword = (password: string): string | null => {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Za-z]/.test(password)) {
    return "Password must contain at least one letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  return null;
};

export const registerUser = async (form: RegisterForm) => {
  // Validate password
  const passwordError = validatePassword(form.password);
  if (passwordError) {
    throw new Error(passwordError);
  }

  try {
    // Register user with Strapi, setting username as email
    const response = await axios.post(
        `${process.env.STRAPI_API_URL}/api/auth/local/register`,
        {
          username: form.email, // Set username as email
          email: form.email,
          password: form.password,
        }
    );

    const { jwt: strapiToken } = response.data;

    // Set HttpOnly cookie with Strapi's JWT
    const cookieStore = await cookies();
    cookieStore.set({
      name: "token",
      value: strapiToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: "strict",
    });

    // Strapi will send confirmation email if configured
    return { status: true, message: "Đăng ký thành công!" };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.error(error.response?.data || error.message);
      throw new Error(
          error.response?.data?.message || error.message || "Registration failed."
      );
    } else if (error instanceof Error) {
      console.error(error.message);
      throw new Error(error.message || "Registration failed.");
    } else {
      throw new Error("An unknown error occurred during registration.");
    }
  }
};
