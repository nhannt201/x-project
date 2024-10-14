// src/app/actions/forgotPasswordActions.ts

"use server";

import axios from "axios";

interface ForgotPasswordForm {
  email: string;
}

export const forgotPassword = async (form: ForgotPasswordForm) => {
  try {
    await axios.post(`${process.env.STRAPI_API_URL}/api/auth/forgot-password`, {
      email: form.email,
    });
    return {
      message: "If this email exists, a password reset link has been sent.",
    };
  } catch (error: any) {
    console.error(error.response?.data || error.message);
    throw new Error("An error occurred. Please try again later.");
  }
};
