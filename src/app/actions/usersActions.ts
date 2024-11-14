"use server";

import {
  getUserBasics,
  getUserParams,
  updateUserInfo,
  updateUserMedia,
} from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";
import {
  UserInfo,
  UserMedia,
  UserMediaUpdate,
  UserResponseData,
} from "@/types/user";
import _sumBy from "lodash/sumBy";

export async function checkUserInfo(): Promise<boolean> {
  const user = await getUserBasics();
  return user !== null && user.user_info !== null;
}

export async function getUserMediaAction(): Promise<UserMedia | null> {
  const user = await getUserBasics();
  if (!user) return null;

  const {
    email,
    id,
    documentId,
    total_media_sizes,
    uploaded_media = [],
  } = user || {};
  if (uploaded_media === null) {
    return {
      email,
      id,
      documentId,
      uploaded_media: [],
      total_media_sizes,
    };
  }

  return {
    email,
    id,
    documentId,
    uploaded_media: uploaded_media.map((m) => m.id),
    total_media_sizes,
  };
}

export async function updateUserMediaAction(
  userId: number,
  formData: UserMediaUpdate,
) {
  await updateUserMedia(userId, formData);
}

export async function getUserInfo(): Promise<
  (UserInfo & { email?: string }) | null
> {
  const user = await getUserBasics();
  if (!user) return null;

  const { email, user_info } = user || {};
  return { email, ...(user_info as UserInfo) };
}

export async function updateUserAction(userId: number, formData: UserInfo) {
  await updateUserInfo(userId, formData);
}

export async function getUserBalance() {
  const user = await getUserBasics();
  if (!user) return {};

  const params: StrapiParams = {
    populate: {
      history_payments: {
        fields: ["amount"],
        filters: {
          hasPaid: {
            $eq: true,
          },
          isCancelled: {
            $eq: false,
          },
        },
      },
    },
  };
  const response = await getUserParams(user.id, params);
  const { history_payments } = response as UserResponseData;
  return _sumBy(history_payments, "amount");
}
