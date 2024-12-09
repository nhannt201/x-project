"use server";
import {
  createPaymentOrder,
  findPaymentOrder,
  updatePaymentOrder,
} from "@/services/paymentServices";
import { PaymentInvoice } from "@/types/payment";
import { formatVNPrice, generateTransactionCode } from "@/utils/paymentUltils";
import _head from "lodash/head";
import { getUser, getUserParams } from "@/services/userServices";
import { StrapiParams } from "@/types/strapi";
import { UserResponseData } from "@/types/user";

import { sendEmail } from "@/services/mailServices";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Ho_Chi_Minh");

export async function getInvoice(paymentId: string) {
  try {
    const { data } = await findPaymentOrder(paymentId);
    return _head(data) as PaymentInvoice;
  } catch (error) {
    console.error("Error checking paymentId code:", error);
    return {} as PaymentInvoice;
  }
}

// async function createHoaDonBkav(paymentId: string, transactionDate: string) {
//   const {
//     updatedAt: invoiceDate = "",
//     note = "",
//     amount,
//     documentId,
//     users_permissions_user: user,
//   } = await getInvoice(paymentId);
//
//   const { user_info, email } = (user as UserResponseData) || {};
//   if (user_info === null) return;
//
//   const {
//     defaultInvoiceInfo = "personal",
//     fullName,
//     phoneNumber,
//     personalAddress,
//     companyName = "",
//     taxCode = "",
//     companyAddress = "",
//     companyEmail = "",
//   } = (user_info as UserInfo) || {};
//   const isPersonal = defaultInvoiceInfo === "personal";
//
//   const itemName = `Gói dịch vụ trả trước ${amount.toLocaleString("vi-VN", {
//     style: "currency",
//     currency: "VND",
//   })}`;
//
//   const commandData: CommandDataCreateUpdate = {
//     CmdType: 100,
//     CommandObject: [
//       {
//         Invoice: {
//           InvoiceTypeID: 1,
//           InvoiceDate: transactionDate || invoiceDate,
//           BuyerName: fullName,
//           BuyerTaxCode: isPersonal ? "" : taxCode,
//           BuyerUnitName: isPersonal ? "" : companyName,
//           BuyerAddress: isPersonal ? personalAddress : companyAddress,
//           BuyerBankAccount: "",
//           PayMethodID: 2, // CK
//           ReceiveTypeID: 1, // Email
//           ReceiverEmail: isPersonal ? email : companyEmail,
//           ReceiverMobile: phoneNumber,
//           ReceiverAddress: isPersonal ? personalAddress : companyAddress,
//           ReceiverName: fullName,
//           Note: _isEmpty(note) ? itemName : note,
//           BillCode: paymentId,
//           CurrencyID: "VND",
//           ExchangeRate: 1.0,
//           InvoiceStatusID: 1,
//         },
//         ListInvoiceDetailsWS: [
//           {
//             ItemName: itemName,
//             UnitName: "Gói",
//             Qty: 1,
//             Price: amount,
//             Amount: amount,
//             TaxRateID: 3,
//             TaxAmount: (amount * 10) / 100,
//             IsDiscount: false,
//             IsIncrease: null,
//             TaxRate: 0,
//             ItemTypeID: 0,
//           },
//         ],
//         ListInvoiceAttachFileWS: [],
//         PartnerInvoiceStringID: paymentId,
//       },
//     ],
//   };
//
//   const eHoadonResponse = await execCommand(ehoadonConfig, commandData);
//   const eHoadonData = JSON.parse(eHoadonResponse.data.Object)[0];
//   const { InvoiceGUID: invoiceGUID } = eHoadonData;
//   if (documentId) await updatePaymentOrder(documentId, { invoiceGUID });
//
//   await sendEmail({
//     to: email,
//     subject: `Nạp tiền thành công gói dịch vụ trả trước ${formatVNPrice(amount)} - UYU`,
//     content: `<p>Thông báo giao dịch nạp tiền vào tài khoản của bạn đã thành công.</p>
// <p>Chi tiết giao dịch:</p>
// <ul>
//     <li><strong>Số tiền nạp:</strong> ${formatVNPrice(amount)}</li>
//     <li><strong>Mã giao dịch:</strong> ${paymentId}</li>
//     <li><strong>Ngày giao dịch:</strong> ${dayjs(transactionDate).format("DD/MM/YYYY")}</li>
// </ul>
// <p>Xem chi tiết giao dịch tại đây:</p>
// <p>
//     <a href="https://uyu.vn/history/${documentId}/details" target="_blank">
//       https://uyu.vn/history/${documentId}/details
//     </a>
// </p>
// <p>Chúng tôi xin cảm ơn bạn đã sử dụng dịch vụ. Nếu có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi.</p>
// <p>Trân trọng,</p>
// <p>Đội ngũ phát triển UYU</p>
// <p>Đây là email tự động, vui lòng không phản hồi lại email này.</p>
// `,
//   });
// }

async function sendEmailSuccess(paymentId: string, transactionDate: string) {
  const {
    amount,
    documentId,
    users_permissions_user: user,
  } = await getInvoice(paymentId);

  const { email } = (user as UserResponseData) || {};

  await sendEmail({
    to: email,
    subject: `Nạp tiền thành công gói dịch vụ trả trước ${formatVNPrice(amount)} - UYU`,
    content: `<p>Thông báo giao dịch nạp tiền vào tài khoản của bạn đã thành công.</p>
<p>Chi tiết giao dịch:</p>
<ul>
    <li><strong>Số tiền nạp:</strong> ${formatVNPrice(amount)}</li>
    <li><strong>Mã giao dịch:</strong> ${paymentId}</li>
    <li><strong>Ngày giao dịch:</strong> ${dayjs(transactionDate).format("DD/MM/YYYY")}</li>
</ul>
<p>Xem chi tiết giao dịch tại đây:</p>
<p>
    <a href="https://uyu.vn/history/${documentId}/details" target="_blank">
      https://uyu.vn/history/${documentId}/details
    </a>
</p>
<p>Chúng tôi xin cảm ơn bạn đã sử dụng dịch vụ. Nếu có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với chúng tôi.</p>
<p>Trân trọng,</p>
<p>Đội ngũ phát triển UYU</p>
<p>Đây là email tự động, vui lòng không phản hồi lại email này.</p>
`,
  });
}

export async function createInvoiceDefault(amount: number) {
  const paymentId = generateTransactionCode();
  const user = await getUser();
  const invoice = await createPaymentOrder({
    paymentId,
    types: "in",
    amount,
    users_permissions_user: user?.documentId,
  });
  return {
    paymentId,
    id: invoice.documentId,
  };
}

export async function createPlanInvoice(
  amount: number,
  types: "in" | "out",
  note?: string,
) {
  const paymentId = generateTransactionCode();
  const user = await getUser();
  if (!user) return;

  await createPaymentOrder({
    paymentId,
    amount,
    types: types,
    users_permissions_user: user.documentId,
    hasPaid: true,
    isRefund: true,
    note,
  });
}

export async function cancelInvoice(paymentId: string) {
  const isMyInvoice = await checkAccessPayment(paymentId);
  if (!isMyInvoice) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  const { documentId = "", hasPaid } = await getInvoice(paymentId);
  if (hasPaid) return;
  await updatePaymentOrder(documentId, { isCancelled: true });
}

// chi cho api call thanh cong.
export async function paidInvoice(
  documentId: string,
  paymentId: string,
  transactionDate: string,
) {
  // await createHoaDonBkav(paymentId, transactionDate);
  await updatePaymentOrder(documentId, { hasPaid: true });
  await sendEmailSuccess(paymentId, transactionDate);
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

export async function checkAccessPayment(paymentId: string) {
  const user = await getUser();
  if (!user) return false;

  const params: StrapiParams = {
    populate: {
      history_payments: {
        filters: {
          paymentId: {
            $eq: paymentId,
          },
        },
      },
    },
  };
  const response = await getUserParams(user.id, params);
  const { history_payments = [] } = response as UserResponseData;
  return history_payments.length > 0;
}
