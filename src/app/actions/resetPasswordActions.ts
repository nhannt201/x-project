// src/app/actions/resetPasswordActions.ts

"use server";

import axios from "axios";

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
      message: "Password has been reset successfully. You can now log in.",
    };
  } catch (error: any) {
    console.error(error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message || error.message || "Password reset failed."
    );
  }
};
