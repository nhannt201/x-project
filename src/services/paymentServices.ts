/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import strapiAxios from "../utils/strapiApi";
import { PaymentInvoice } from "@/types/payment";
import { getInvoice } from "@/app/actions/paymentActions";
import { notFound } from "next/navigation";
//
// const GMAIL_THREADS_URL =
//   "https://gmail.googleapis.com/gmail/v1/users/me/threads";
//
// export const setMailAsMarkRead = async (
//   accessToken: string,
//   mailId: string
// ) => {
//   const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages/${mailId}/modify`;
//
//   const data = {
//     removeLabelIds: ["UNREAD", "Label_8063547903459605016"], // Remove UYU_TOKEN
//     addLabelIds: ["Label_1068529149602481684"], // Move to TOKEN_HANDLED
//   };
//
//   try {
//     await axios.post(url, data, {
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${accessToken}`,
//       },
//     });
//   } catch (error: any) {
//     console.error("Có lỗi khi đánh dấu payment đã đọc:", error.message);
//   }
// };

// Dùng SePay Payment.
export async function getConfirmPayment(
    paymentId: string
) {
  const {  hasPaid } = await getInvoice(paymentId);
  return hasPaid;
}

// export async function getConfirmPaymentByGmail(
//   accessToken: string,
//   paymentId: string
// ) {
//   const { documentId = "", amount, hasPaid } = await getInvoice(paymentId);
//   if (hasPaid) return true; // Check neu da thanh toan roi thi true lun!
//
//   const label = `uyu_token`;
//   const params = new URLSearchParams({
//     q: `label:"${label}" "${paymentId}" "${amount + (amount * 10) / 100}"`,
//     maxResults: `1`,
//   });
//   const response = await axios.get(GMAIL_THREADS_URL, {
//     headers: {
//       Authorization: `Bearer ${accessToken}`,
//     },
//     params,
//   });
//
//   try {
//     const { threads = [] } = response.data || {};
//     if (_isEmpty(threads)) return false;
//
//     const { snippet, id: mailId } = threads[0];
//     const validate = _includes(snippet, paymentId);
//     if (validate) {
//       await paidInvoice(documentId, paymentId);
//     }
//
//     await setMailAsMarkRead(accessToken, mailId);
//
//     return validate;
//   } catch (error: any) {
//     console.error("Có lỗi xảy ra khi kiểm tra payment: ", error.message);
//     return false;
//   }
// }

// export const updatePaymentTokens = async (posts: {
//   access_token?: string;
//   refresh_token?: string;
//   tokens?: object;
// }) => {
//   const response = await strapiAxios.put(`/payment-gmail-token`, {
//     data: posts,
//   });
//   return response.data;
// };
//
// export const getPaymentTokens = async () => {
//   const response = await strapiAxios.get(`/payment-gmail-token`);
//   return response.data;
// };

export const getPaymentConfig = async () => {
  const response = await strapiAxios.get(`/payment-config`);
  return response.data;
};

export const createPaymentOrder = async (posts: {
  paymentId?: string;
  amount?: string | number;
  users_permissions_user?: string | number;
}): Promise<PaymentInvoice> => {
  const response = await strapiAxios.post(`/history-payments`, {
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
  }
) => {
  const response = await strapiAxios.put(`/history-payments/${documentId}`, {
    data: posts,
  });
  return response.data;
};

export const getPaymentOrder = async (documentId: string) => {
  try {
    // Gửi yêu cầu GET tới API
    const response = await strapiAxios.get(`/history-payments/${documentId}`);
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
  const response = await strapiAxios.get(`/history-payments`, {
    params: {
      filters: {
        paymentId,
      },
      populate: ["users_permissions_user"],
    },
  });
  return response.data;
};
