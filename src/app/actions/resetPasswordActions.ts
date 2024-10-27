// src/app/actions/resetPasswordActions.ts

"use server";

import axios, { AxiosError } from "axios";

interface ResetPasswordForm {
  code: string;
  password: string;
}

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

export const resetPassword = async (form: ResetPasswordForm) => {
  // Validate password
  const passwordError = validatePassword(form.password);
  if (passwordError) {
    throw new Error(passwordError);
  }

  try {
    await axios.post(`${process.env.STRAPI_API_URL}/api/auth/reset-password`, {
      code: form.code,
      password: form.password,
      passwordConfirmation: form.password, // Ensure password confirmation matches
    });
    return {
      message: "Mật khẩu đã được đặt lại thành công. Bây giờ bạn có thể đăng nhập.",
    };
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.error(error.response?.data || error.message);
      throw new Error(
          error.response?.data?.message || error.message || "Password reset failed."
      );
    } else if (error instanceof Error) {
      console.error(error.message);
      throw new Error(error.message || "Password reset failed.");
    } else {
      throw new Error("An unknown error occurred during password reset.");
    }
  }
};
