import { UserResponseData } from "./user";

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
  note?: string;
  invoiceGUID?: string;
  users_permissions_user?: UserResponseData;
  isRefund: boolean;
}
