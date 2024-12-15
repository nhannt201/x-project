"use server";

import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";

interface RegisterForm {
  email: string;
  password: string;
}

// Password validation function
const validatePassword = (password: string): string | null => {
  if (password.length < 8) {
    return "Mật khẩu phải có ít nhất 8 ký tự.";
  }
  if (!/[A-Za-z]/.test(password)) {
    return "Mật khẩu phải chứa ít nhất một chữ cái.";
  }
  if (!/[0-9]/.test(password)) {
    return "Mật khẩu phải chứa ít nhất một chữ số.";
  }
  if (!/[!@#$%^&*(),.?":{}|<>_]/.test(password)) {
    return "Mật khẩu phải chứa ít nhất một ký tự đặc biệt.";
  }
  return null;
};

export const registerUser = async (form: RegisterForm) => {
  // Validate password
  const passwordError = validatePassword(form.password);
  if (passwordError) {
    return {
      msg: passwordError,
      status: "error",
    };
  }

  try {
    // Register user with Strapi, setting username as email
    const response = await axios.post(
      `${process.env.STRAPI_API_URL}/api/auth/local/register`,
      {
        username: form.email, // Set username as email
        email: form.email,
        password: form.password,
      },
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
    return { status: "success", msg: "Đăng ký thành công!" };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.error?.message;
      console.error(message);
      if (message === "Email or Username are already taken") {
        return {
          msg: "Tài khoản đã tồn tại, vui lòng lựa chọn một email khác để đăng ký.",
          status: "error",
        };
      }

      if (message.toLowerCase() === "email must be a valid email") {
        return {
          msg: "Email không hợp lệ, vui lòng nhập email đúng định dạng hỗ trợ.",
          status: "error",
        };
      }

      return {
        msg: "Đã có lỗi xảy ra trong quá trình đăng ký. Vui lòng thử lại sao.",
        status: "error",
      };
    } else {
      return {
        msg: "Đã có lỗi xảy ra trong quá trình đăng ký. Vui lòng thử lại sao.",
        status: "error",
      };
    }
  }
};
