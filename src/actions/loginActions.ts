"use server";
import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";
import { UserResponseData } from "@/types/user";
import { createDefaultPlanAction } from "@/actions/usersActions";

interface LoginForm {
  email: string;
  password: string;
}

interface LoginSuccessResponse {
  jwt: string;
  user: UserResponseData;
}

interface LoginErrorResponse {
  status: number;
  name: string;
  message: string;
  details: Record<string, unknown>;
}

interface APIErrorResponse {
  data: null;
  error: LoginErrorResponse;
}

// Hàm chuyển đổi thông điệp lỗi từ tiếng Anh sang tiếng Việt
const translateErrorMessage = (message?: string): string => {
  switch (message) {
    case "Your account has been blocked by an administrator":
      return "Tài khoản của bạn đã bị chặn do vi phạm chính sách của chúng tôi. Vui lòng liên hệ bộ phận hỗ trợ.";
    case "Your account email is not confirmed":
      return "Vui lòng xác nhận email của bạn trước khi đăng nhập.";
    // Thêm các trường hợp khác nếu có
    default:
      return "Đăng nhập không thành công.";
  }
};

export const loginUser = async (form: LoginForm) => {
  try {
    // Gọi API đăng nhập của Strapi
    const response = await axios.post<LoginSuccessResponse>(
      `${process.env.STRAPI_API_URL}/api/auth/local`,
      {
        identifier: form.email,
        password: form.password,
      },
    );

    const { jwt: strapiToken, user } = response.data;

    // Kiểm tra xem email đã được xác nhận chưa
    if (!user.confirmed) {
      throw new Error("Vui lòng xác nhận email của bạn trước khi đăng nhập.");
    }

    // Thiết lập cookie HttpOnly với JWT của Strapi
    const cookieStore = await cookies();
    cookieStore.set({
      name: "token",
      value: strapiToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 ngày
      sameSite: "strict",
    });

    if (user.start_plan_date === null && user.expiration_date === null) {
      await createDefaultPlanAction();
    }
    return { user };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<APIErrorResponse>;

      // console.error(axiosError.response?.data?.error || axiosError.message);

      // Kiểm tra lỗi cụ thể: status 400 và thông điệp lỗi phù hợp
      if (
        axiosError.response?.data?.error?.status === 400 &&
        axiosError.response.data.error.message ===
          "Your account has been blocked by an administrator"
      ) {
        throw new Error(
          "Tài khoản của bạn đã bị chặn do vi phạm chính sách của chúng tôi. Vui lòng liên hệ bộ phận hỗ trợ.",
        );
      }

      if (
        axiosError.response?.data?.error?.status === 400 &&
        axiosError.response.data.error.message ===
          "Your account email is not confirmed"
      ) {
        throw new Error("Vui lòng xác nhận email của bạn trước khi đăng nhập.");
      }

      // Xử lý các lỗi khác
      throw new Error(
        translateErrorMessage(axiosError.response?.data?.error?.message),
      );
    } else {
      // Xử lý các lỗi không phải của Axios
      // console.error("Đã xảy ra lỗi không mong muốn", error);
      throw new Error("Đăng nhập không thành công.");
    }
  }
};
