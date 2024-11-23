"use server";
import {
  getUserBasics,
  getUserParams,
  updateUserInfo,
  updateUserMedia,
  updateUserPlan,
} from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";
import {
  PlanFeatures,
  UserInfo,
  UserInfoShared,
  UserMedia,
  UserMediaUpdate,
  UserResponseData,
} from "@/types/user";
import _sumBy from "lodash/sumBy";
import dayjs from "dayjs";
import { getPlans } from "@/services/planUpgradeServices";
import {
  calculateRefund,
  calculateTotalWithRefund,
} from "@/utils/paymentUltils";
import { createPlanInvoice } from "@/app/actions/paymentActions";
import { createFeedback } from "@/services/feedbackServices";
import { getProjectStorage } from "@/app/actions/projectActions";
import { DEFAULT_FREE_PLAN } from "@/utils/constant";
import { decryptData } from "@/utils/rsaServerUtils";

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

export async function updateUserMediaAction(formData: UserMediaUpdate) {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  await updateUserMedia(userInfo.id, formData);
}

export async function getUserInfo(): Promise<UserInfoShared | null> {
  const user = await getUserBasics();
  if (!user) return null;

  const {
    id,
    email,
    user_info,
    plan_upgrade,
    expiration_date,
    start_plan_date,
    total_media_sizes,
  } = user || {};
  return {
    id,
    email,
    plan_upgrade,
    expiration_date,
    start_plan_date,
    total_media_sizes,
    ...(user_info as UserInfo),
  };
}

export async function updateUserAction(dataEncoded: string) {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  const formData = decryptData(dataEncoded) as UserInfo;

  await updateUserInfo(userInfo.id, formData);
}

export async function upgradePlanAction(dataEncoded: string) {
  const formData = decryptData(dataEncoded) as {
    planCode: string;
    selectedMonths: number;
  };
  const { planCode, selectedMonths } = formData;

  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  const plan = await getPlans();
  const selectedPlan = plan.data.find((p) => p.code === planCode);
  if (!selectedPlan || !selectedPlan.id) {
    throw new Error("Gói đăng ký không tồn tại!");
  }

  const accountBalance = await getUserBalance();
  const total = calculateTotalWithRefund(selectedPlan, selectedMonths);
  if (total > accountBalance) {
    throw new Error("Số dư không đủ để thực hiện giao dịch này!");
  }

  const { expiration_date } = userInfo;

  const now = dayjs();
  let newExpirationDate: dayjs.Dayjs | undefined;
  if (expiration_date && selectedPlan.code !== "free") {
    newExpirationDate = dayjs(expiration_date).add(
      formData.selectedMonths,
      "month",
    );
  } else {
    newExpirationDate = now.add(formData.selectedMonths, "month");
  }

  await createPlanInvoice(
    total,
    "out",
    `Nâng cấp gói ${selectedPlan.name} ${selectedMonths} tháng`,
  );
  await updateUserPlan(userInfo.id, {
    plan_upgrade: selectedPlan.id,
    expiration_date: newExpirationDate.toISOString(),
    start_plan_date: now.toISOString(),
  });
}

export async function cancelPlanAction() {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  const plan = await getPlans();
  const selectedPlan = plan.data.find((p) => p.code === "free");
  if (!selectedPlan || !selectedPlan.id) {
    throw new Error("Gói đăng ký không tồn tại!");
  }

  const { expiration_date, plan_upgrade, start_plan_date } = userInfo;
  const refund = calculateRefund(
    start_plan_date!,
    expiration_date!,
    plan_upgrade!,
  );
  if (refund > 0) {
    await createPlanInvoice(refund, "in", `Hoàn tiền gói ${plan_upgrade.name}`);
  }

  await updateUserPlan(userInfo.id, {
    plan_upgrade: selectedPlan.id,
    expiration_date: new Date().toISOString(),
    start_plan_date: new Date().toISOString(),
  });
}

export async function getUserBalance() {
  const user = await getUserBasics();
  if (!user) return 0;

  const params: StrapiParams = {
    populate: {
      history_payments: {
        fields: ["amount", "types"],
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
  return _sumBy(history_payments, (payment) => {
    return payment.types === "in" ? payment.amount : -payment.amount;
  });
}

export async function sendUserFeedback(feedback: string) {
  if (feedback.length > 1000) {
    throw new Error("Nội dung feedback quá dài, vui lòng ngắn hơn 1000 kí tự");
  }

  if (feedback.length < 10) {
    throw new Error("Nội dung feedback quá ngắn, vui lòng viết dài hơn");
  }

  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Tài khoản không tồn tại");
  }

  await createFeedback({ userId: userInfo.id, feedback });
}

export async function getUserStorage(): Promise<{
  isMaxStorage: boolean;
  plan: PlanFeatures;
}> {
  const projectStorage = await getProjectStorage();
  const userInfo = await getUserInfo();
  if (!userInfo)
    return { isMaxStorage: false, plan: DEFAULT_FREE_PLAN.features };
  const mediaStorage = userInfo?.total_media_sizes || 0;
  const currentPlan = userInfo?.plan_upgrade;

  const kbToMB = (kb: number): number => kb / 1000;

  const mediaStorageMB = kbToMB(mediaStorage);
  const projectStorageMB = kbToMB(projectStorage);
  const usedStorageMB = mediaStorageMB + projectStorageMB;

  return {
    isMaxStorage: usedStorageMB > currentPlan?.features.storage,
    plan: currentPlan?.features,
  };
}
