/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import strapiApi from "../lib/strapiApi";
import { PaymentInvoice } from "@/types/payment";
import { getInvoice } from "@/app/actions/paymentActions";
import { notFound } from "next/navigation";

// Dùng SePay Payment.
export async function getConfirmPayment(paymentId: string) {
  const { hasPaid } = await getInvoice(paymentId);
  return hasPaid;
}

export const getPaymentConfig = async () => {
  const response = await strapiApi.get(`/payment-config`);
  return response.data;
};

export const createPaymentOrder = async (posts: {
  paymentId?: string;
  amount?: string | number;
  users_permissions_user?: string | number;
}): Promise<PaymentInvoice> => {
  const response = await strapiApi.post(`/history-payments`, {
    data: posts,
  });
  return response.data;
};

export const updatePaymentOrder = async (
  documentId: string,
  posts: {
    hasPaid?: boolean;
    isCancelled?: boolean;
    invoiceGUID?: string;
    note?: string;
    isSpent?: boolean;
  },
) => {
  const response = await strapiApi.put(`/history-payments/${documentId}`, {
    data: posts,
  });
  return response.data;
};

export const getPaymentOrder = async (documentId: string) => {
  try {
    // Gửi yêu cầu GET tới API
    const response = await strapiApi.get(`/history-payments/${documentId}`);
    return response.data;
  } catch (error) {
    // Kiểm tra nếu lỗi là 404
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      // Chuyển hướng đến trang 404
      notFound();
    }
    // Nếu không phải lỗi 404, ném lại lỗi để xử lý ở nơi gọi hàm
    throw error;
  }
};

export const findPaymentOrder = async (paymentId: string) => {
  const response = await strapiApi.get(`/history-payments`, {
    params: {
      filters: {
        paymentId,
      },
      populate: ["users_permissions_user"],
    },
  });
  return response.data;
};
