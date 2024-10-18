"use server";

import {
  createPaymentOrder,
  findPaymentOrder,
  updatePaymentOrder,
} from "@/services/paymentServices";
import { PaymentInvoice } from "@/types/payment";
import { generateTransactionCode } from "@/utils/paymentUltils";
import axios from "axios";
import _head from "lodash/head";
import { getUser, getUserParams } from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";
import { UserResponseData } from "@/types/user";

export async function checkPaymentId(paymentId: string) {
  try {
    const response = await axios.get(
      `${process.env.UYU_URL}/api/auth/payment?code=${paymentId}&key=${process.env.SERVER_INWORK_KEY}`
    );
    return response.data.status;
  } catch (error) {
    console.error("Error checking paymentId code:", error);
    return false;
  }
}

export async function getInvoice(invoiceId: string) {
  try {
    const { data } = await findPaymentOrder(invoiceId);
    return _head(data) as PaymentInvoice;
  } catch (error) {
    console.error("Error checking paymentId code:", error);
    return {} as PaymentInvoice;
  }
}

export async function createInvoice(amount: number | string) {
  const paymentId = generateTransactionCode();
  const user = await getUser();
  const invoice = await createPaymentOrder({
    paymentId,
    amount,
    users_permissions_user: user?.documentId,
  });
  return {
    paymentId,
    id: invoice.documentId,
  };
}

export async function cancelInvoice(paymentId: string) {
  const { documentId = "" } = await getInvoice(paymentId);
  await updatePaymentOrder(documentId, { isCancelled: true });
}

export async function paidInvoice(documentId: string) {
  await updatePaymentOrder(documentId, { hasPaid: true });
}

export async function getPaymentHistory() {
  const user = await getUser();
  if (!user) return [];

  const params: StrapiParams = {
    populate: "history_payments",
  };
  const response = await getUserParams(user.id, params);
  const { history_payments = [] } = response as UserResponseData;
  return history_payments as PaymentInvoice[];
}
