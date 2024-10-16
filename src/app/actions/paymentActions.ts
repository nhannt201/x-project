"use server";

import axios from "axios";

export async function checkPaymentId(
  code: string,
  selectedAmount: number | string
) {
  try {
    const response = await axios.get(
      `${process.env.UYU_URL}/api/auth/payment?code=${code}&amount=${selectedAmount}&key=${process.env.SERVER_INWORK_KEY}`
    );
    return response.status;
  } catch (error) {
    console.error("Error checking paymentId code:", error);
    return false;
  }
}

export async function createPayment(
  code: string,
  selectedAmount: number | string
) {
  // try {
  //   const response = await axios.get(
  //     `${process.env.UYU_URL}/api/auth/payment?code=${code}&amount=${selectedAmount}&key=${process.env.SERVER_INWORK_KEY}`
  //   );
  //   return response.status;
  // } catch (error) {
  //   console.error("Error checking paymentId code:", error);
  //   return false;
  // }
}
