"use server";

import { getUserBasics, getUserParams, updateUser} from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";
import { UserInfo, UserResponseData } from "@/types/user";
import _sumBy from "lodash/sumBy";

export async function checkUserInfo(): Promise<boolean> {
  const user = await getUserBasics();
  return user !== null;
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
  await updateUser(userId, formData);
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
          isSpent: {
            $eq: false,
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
