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
      },
    );
    return {
      message:
        "Email đã được xác minh thành công. Bây giờ bạn có thể đăng nhập.",
      status: "success",
    };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.error(error.response?.data || error.message);
      return {
        message:
          "Xác minh email không thành công. Liên kết có thể đã hết hạn hoặc không hợp lệ.",
        status: "error",
      };
    } else if (error instanceof Error) {
      return {
        message:
          "Đã xảy ra lỗi không xác định. Không thể xác thực email vào lúc này.",
        status: "error",
      };
    }
  }
};
