import { UserInfo } from "os";
import { UserResponseData } from "./user";

export interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  token_type: string;
}

export interface PaymentConfig {
  bank_number: string;
  bank_name: string;
  amounts: { value: number; label: string }[];
  countdown_seconds: number;
}

export interface PaymentInvoice {
  id: number;
  documentId?: string;
  paymentId: string;
  amount: number;
  hasPaid: boolean;
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string;
  locale?: null | string;
  isCancelled: boolean;
  types: "in" | "out";
  isSpent?: boolean;
  note?: string;
  invoiceGUID?: string;
  users_permissions_user?: UserResponseData;
}

export interface PaymentInvoiceResponse {
  data: PaymentInvoice;
  meta: object;
}
