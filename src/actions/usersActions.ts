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
  formatVNPrice,
} from "@/utils/paymentUltils";
import { createPlanInvoice } from "@/actions/paymentActions";
import { createFeedback } from "@/services/feedbackServices";
import {
  deleteUserProjectCache,
  getProjectStorage,
} from "@/actions/projectActions";
import { DEFAULT_FREE_PLAN } from "@/utils/constant";
import { decryptData } from "@/utils/rsaServerUtils";
import { sendEmail } from "@/services/mailServices";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);
dayjs.locale("vi");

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

  const plans = await getPlans();
  const selectedPlan = plans.data.find((p) => p.code === planCode);
  if (!selectedPlan || !selectedPlan.id) {
    throw new Error("Gói đăng ký không tồn tại!");
  }

  const accountBalance = await getUserBalance();
  const total = calculateTotalWithRefund(selectedPlan, selectedMonths);
  if (total > accountBalance) {
    throw new Error("Số dư không đủ để thực hiện giao dịch này!");
  }

  const { expiration_date, start_plan_date } = userInfo;

  const now = dayjs();
  let newExpirationDate: dayjs.Dayjs;
  let startDay: dayjs.Dayjs;

  const isRenewal = expiration_date
    ? !dayjs().isAfter(dayjs(expiration_date))
    : false;

  if (isRenewal && selectedPlan.code !== "free") {
    // **Gia hạn**: Cộng thêm tháng vào expiration_date hiện tại
    newExpirationDate = dayjs(expiration_date).add(selectedMonths, "month");

    // Thiết lập lại thời gian của newExpirationDate để trùng với expiration_date hiện tại
    const existingExpirationDate = dayjs(expiration_date);
    newExpirationDate = newExpirationDate
      .hour(existingExpirationDate.hour())
      .minute(existingExpirationDate.minute())
      .second(existingExpirationDate.second())
      .millisecond(existingExpirationDate.millisecond());

    // Giữ nguyên start_day
    startDay = dayjs(start_plan_date);
  } else {
    // **Nâng cấp mới**: Cộng thêm tháng vào ngày hiện tại
    newExpirationDate = now.add(selectedMonths, "month");

    // Thiết lập lại thời gian của newExpirationDate để trùng với now
    newExpirationDate = newExpirationDate
      .hour(now.hour())
      .minute(now.minute())
      .second(now.second())
      .millisecond(now.millisecond());

    // Thiết lập start_day là now
    startDay = now;
  }

  if (isRenewal && !selectedPlan.can_renewal) {
    throw new Error("Gói này không thể gia hạn!");
  }

  const textUpgrade = isRenewal ? "Gia hạn" : "Nâng cấp";

  await createPlanInvoice(
    total,
    "out",
    `${textUpgrade} gói ${selectedPlan.name} ${selectedMonths} tháng`,
  );

  const startDayISO = startDay.toISOString();
  const endDayISO = newExpirationDate.toISOString();

  await deleteUserProjectCache();

  await sendEmail({
    to: userInfo.email,
    subject: `${textUpgrade} thành công gói ${selectedPlan.name} ${selectedMonths} tháng - UYU`,
    content: `<p>Chào bạn,</p>
<p>Chúng tôi rất vui thông báo rằng bạn đã ${textUpgrade.toLowerCase()} thành công gói <strong>${selectedPlan.name}</strong>.</p>
<p>Chi tiết gói dịch vụ của bạn:</p>
<ul>
    <li><strong>Số tháng ${textUpgrade.toLowerCase()}:</strong> ${selectedMonths} tháng</li>
    <li><strong>Ngày bắt đầu:</strong> ${dayjs(startDayISO).format("DD/MM/YYYY HH:mm:ss")}</li>
    <li><strong>Hạn sử dụng:</strong> ${dayjs(endDayISO).format("DD/MM/YYYY HH:mm:ss")}</li>
</ul>
<p>Chúng tôi hy vọng bạn sẽ hài lòng với các tính năng của gói <strong>${selectedPlan.name}</strong>. Nếu có bất kỳ câu hỏi hoặc vấn đề gì, đừng ngần ngại liên hệ với chúng tôi.</p>
<p>Trân trọng,</p>
<p>Đội ngũ phát triển UYU</p>
`,
  });

  // Chuẩn bị dữ liệu để cập nhật
  const updateData: {
    plan_upgrade: number;
    expiration_date: string;
    start_plan_date?: string; // Tùy chọn, chỉ cập nhật nếu không phải gia hạn
  } = {
    plan_upgrade: selectedPlan.id,
    expiration_date: endDayISO,
  };

  if (!isRenewal) {
    // Chỉ cập nhật start_plan_date nếu là nâng cấp mới
    updateData.start_plan_date = startDayISO;
  }

  await updateUserPlan(userInfo.id, updateData);
}

export async function createDefaultPlanAction() {
  const userInfo = await getUserInfo();
  if (!userInfo) {
    throw new Error("Người dùng không tồn tại!");
  }

  const plan = await getPlans();
  const selectedPlan = plan.data.find((p) => p.code === "free");
  if (!selectedPlan || !selectedPlan.id) {
    throw new Error("Gói đăng ký không tồn tại!");
  }

  await updateUserPlan(userInfo.id, {
    plan_upgrade: selectedPlan.id,
    expiration_date: new Date().toISOString(),
    start_plan_date: new Date().toISOString(),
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

  if (plan_upgrade.code === "free") {
    return;
  }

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

  await deleteUserProjectCache();

  await sendEmail({
    to: userInfo.email,
    subject: `Hủy gói ${plan_upgrade.name} thành công - UYU`,
    content: `<p>Chào bạn,</p>
<p>Chúng tôi rất tiếc khi phải thông báo rằng gói <strong>${plan_upgrade.name}</strong> của bạn đã bị hủy thành công.</p>
<p>Thông tin về việc hủy gói dịch vụ:</p>
<ul>
    <li><strong>Gói dịch vụ:</strong> ${plan_upgrade.name}</li>
    <li><strong>Ngày đăng ký:</strong> ${dayjs(start_plan_date).format("DD/MM/YYYY")}</li>
    <li><strong>Ngày hết hạn:</strong> ${dayjs(expiration_date).format("DD/MM/YYYY")}</li>
    <li><strong>Ngày hủy:</strong> ${dayjs(new Date().toISOString()).format("DD/MM/YYYY")}</li>
    <li><strong>Số tiền đã hoàn lại:</strong> ${formatVNPrice(refund)}</li>
</ul>
<p>Chúng tôi rất tiếc vì sự bất tiện này và hy vọng sẽ được phục vụ bạn trong tương lai. Nếu có bất kỳ câu hỏi nào hoặc muốn nâng cấp lại gói dịch vụ, đừng ngần ngại liên hệ với chúng tôi.</p>
<p>Trân trọng,</p>
<p>Đội ngũ phát triển UYU</p>
`,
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
