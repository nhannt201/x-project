// src/app/actions/confirmEmailActions.ts

"use server";

import axios from "axios";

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
    return { message: "Email confirmed successfully. You can now log in." };
  } catch (error: any) {
    console.error(error.response?.data || error.message);
    throw new Error(
      "Email confirmation failed. The link may have expired or is invalid."
    );
  }
};
