import { PaymentInvoice } from "./payment";
import { Project } from "./project";

export interface UserResponseData {
  id: number;
  documentId: string;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string | null;
  user_info: null | UserInfo;
  history_payments: PaymentInvoice[];
  projects?: Project[];
}

export interface UserInfo {
  fullName: string;
  personalAddress: string;
  phoneNumber: string;
  companyName?: string;
  taxCode?: string | number;
  companyAddress?: string;
  companyEmail?: string;
  defaultInvoiceInfo: "personal" | "company";
}

export interface AccountParams {
  email: string;
  uid: number;
  user_info: null | UserInfo;
}
