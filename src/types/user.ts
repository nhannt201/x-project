import { PaymentInvoice } from "./payment";
import { Project } from "./project";
import { ImageData } from "@/types/strapi";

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
  uploaded_media?: ImageData[] | null;
  total_media_sizes: number;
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

export interface UserMedia {
  id: number;
  documentId: string;
  email: string;
  total_media_sizes: number;
  uploaded_media: number[] | [];
}

export interface UserMediaUpdate {
  uploaded_media?: number[];
  total_media_sizes: number;
}

export interface AccountParams {
  email: string;
  uid: number;
  user_info: null | UserInfo;
}
