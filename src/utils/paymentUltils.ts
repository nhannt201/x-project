import dayjs from "dayjs";
import { PlanUpgradeResponse } from "@/types/user";

export function generateTransactionCode(): string {
  const prefix = "UYU";
  const timestamp = Date.now().toString(36).toUpperCase(); // Thời gian hiện tại chuyển sang base36
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomStr = "";
  for (let i = 0; i < 4; i++) {
    // Thêm 4 ký tự ngẫu nhiên
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return (prefix + timestamp + randomStr).toUpperCase();
}

export const formatVNPrice = (price: number) => {
  return Number(price).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
};

export const calculateTotal = (
  selectedPackage: PlanUpgradeResponse,
  selectedMonths: number,
): number => {
  if (!selectedPackage) return 0;
  let total = 0;

  total += selectedPackage.priceMonthly * selectedMonths;

  return total;
};

export const calculateRefund = (
  expirationDate: string,
  currentPackage: PlanUpgradeResponse,
): number => {
  if (!expirationDate || currentPackage?.code === "free") return 0;

  const now = dayjs();
  const expiration = dayjs(expirationDate);

  if (now.isAfter(expiration)) return 0;

  // Tính số tháng còn lại, làm tròn lên nếu còn ngày
  const remainingMonths = expiration.diff(now, "month", true);
  const refundMonths = Math.ceil(remainingMonths);

  // Tính số tiền hoàn lại
  return refundMonths * currentPackage.priceMonthly;
};

export const calculateTotalWithRefund = (
  selectedPackage: PlanUpgradeResponse,
  selectedMonths: number,
): number => {
  if (!selectedPackage) return 0;

  return calculateTotal(selectedPackage, selectedMonths);
};
