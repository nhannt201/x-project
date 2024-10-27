// src/app/actions/confirmEmailActions.ts

"use server";

import axios, { AxiosError } from "axios";

interface ConfirmEmailForm {
  confirmation: string;
}

export const confirmEmail = async (form: ConfirmEmailForm) => {
  try {
    await axios.get(
        `${process.env.STRAPI_API_URL}/api/auth/email-confirmation`,
        {
          params: { confirmation: form.confirmation },
        }
    );
    return { message: "Email đã được xác minh thành công. Bây giờ bạn có thể đăng nhập." };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.error(error.response?.data || error.message);
      throw new Error(
          "Xác minh email không thành công. Liên kết có thể đã hết hạn hoặc không hợp lệ."
      );
    } else if (error instanceof Error) {
      console.error(error.message);
      throw new Error("An unknown error occurred.");
    } else {
      throw new Error("An unexpected error occurred.");
    }
  }
};
