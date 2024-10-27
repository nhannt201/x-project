// src/app/actions/forgotPasswordActions.ts

"use server";

import axios, { AxiosError } from "axios";

interface ForgotPasswordForm {
  email: string;
}

export const forgotPassword = async (form: ForgotPasswordForm) => {
  try {
    await axios.post(`${process.env.STRAPI_API_URL}/api/auth/forgot-password`, {
      email: form.email,
    });
    return {
      message: "Nếu email này tồn tại, một liên kết đặt lại mật khẩu đã được gửi.",
    };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.error(error.response?.data || error.message);
        throw new Error("Đã xảy ra lỗi khi gửi liên kết đặt lại.");
    } else if (error instanceof Error) {
      console.error(error.message);
      throw new Error("Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.");
    } else {
      throw new Error("An unknown error occurred.");
    }
  }
};
