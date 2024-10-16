import axios from "axios";
import strapiAxios from "../utils/strapiApi";
import _includes from "lodash/includes";
import _isEmpty from "lodash/isEmpty";

const GMAIL_THREADS_URL =
  "https://gmail.googleapis.com/gmail/v1/users/me/threads";

export async function getConfirmPayment(
  accessToken: string,
  paymentId: string,
  amount: string | number | null
) {
  const label = `MBBank_Received`;
  const params = new URLSearchParams({
    q: `label:"${label}" "${paymentId}" "${amount}.00"`,
    maxResults: `1`,
  });

  const response = await axios.get(GMAIL_THREADS_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    params,
  });

  const { threads = [] } = response.data || {};
  if (_isEmpty(threads)) return false;

  const validate = _includes(threads[0].snippet, paymentId);

  return validate;
}

export const updatePaymentTokens = async (posts: {
  access_token?: string;
  refresh_token?: string;
  tokens?: object;
}) => {
  const response = await strapiAxios.put(`/payment-gmail-token`, {
    data: posts,
  });
  return response.data;
};

export const getPaymentTokens = async () => {
  const response = await strapiAxios.get(`/payment-gmail-token`);
  return response.data;
};

export const getPaymentConfig = async () => {
  const response = await strapiAxios.get(`/payment-config`);
  return response.data;
};

export const createPaymentOrder = async (posts: {
  paymentId?: string;
  amount?: string | number;
  users_permissions_user?: string;
}) => {
  const response = await strapiAxios.post(`/history-payment`, {
    data: posts,
  });
  return response.data;
};

export const updatePaymentOrder = async (
  documentId: string,
  posts: {
    hasPaid?: boolean;
    isCancelled?: boolean;
  }
) => {
  const response = await strapiAxios.put(`/history-payment/${documentId}`, {
    data: posts,
  });
  return response.data;
};
