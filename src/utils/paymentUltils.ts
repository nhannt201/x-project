import dayjs from "dayjs";
import { PlanUpgradeResponse } from "@/types/user";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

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

/**
 * Tính toán số tiền hoàn lại dựa trên thời gian còn lại.
 *
 * @param startDate - Ngày bắt đầu đăng ký (ISO string).
 * @param expirationDate - Ngày hết hạn đăng ký (ISO string).
 * @param currentPackage - Thông tin gói đăng ký hiện tại.
 * @returns Số tiền hoàn lại (VND).
 */
export const calculateRefund = (
  startDate: string,
  expirationDate: string,
  currentPackage: PlanUpgradeResponse,
): number => {
  // Nếu không có ngày hết hạn hoặc gói hiện tại là miễn phí, không hoàn lại tiền
  if (!expirationDate || currentPackage?.code === "free") return 0;

  const now = dayjs().tz("Asia/Ho_Chi_Minh"); // Ngày hiện tại
  const start = dayjs(startDate).tz("Asia/Ho_Chi_Minh"); // Ngày bắt đầu
  const expiration = dayjs(expirationDate).tz("Asia/Ho_Chi_Minh"); // Ngày hết hạn

  // Nếu đã hết hạn thì không có tiền hoàn lại
  if (now.isAfter(expiration)) return 0;

  // Tính tổng số giây trong gói đăng ký
  const totalSecondsSubscription = expiration.diff(start, "second");

  // Sử dụng calculateTimeRemaining để lấy thời gian còn lại
  const timeRemaining = calculateTimeRemaining(expirationDate);
  const remainingSeconds =
    timeRemaining.days * 86400 +
    timeRemaining.hours * 3600 +
    timeRemaining.minutes * 60 +
    timeRemaining.seconds;

  // Tính tỷ lệ thời gian còn lại
  const remainingFraction = Math.min(
    remainingSeconds / totalSecondsSubscription,
    1,
  );

  const priceMonthly = currentPackage.priceMonthly;

  // Tính tổng số tháng đăng ký dựa trên sự khác biệt giữa startDate và expirationDate
  const totalMonths = expiration.diff(start, "month", true); // 'true' để lấy giá trị float

  // Tính tổng số tiền đã thanh toán cho gói đăng ký hiện tại
  const totalPaid = priceMonthly * totalMonths;

  // Tính số tiền hoàn lại dựa trên tỷ lệ thời gian còn lại
  const refundAmount = remainingFraction * totalPaid;

  // Làm tròn số tiền hoàn lại
  return Math.round(refundAmount);
};

export const calculateTotalWithRefund = (
  selectedPackage: PlanUpgradeResponse,
  selectedMonths: number,
): number => {
  if (!selectedPackage) return 0;

  return calculateTotal(selectedPackage, selectedMonths);
};

/**
 * Tính số ngày, giờ, phút và giây còn lại trước khi gói hết hạn.
 * @param expirationDate Ngày hết hạn gói.
 * @returns Một đối tượng chứa days, hours, minutes và seconds còn lại.
 */
export const calculateTimeRemaining = (expirationDate: string) => {
  const now = dayjs();
  const expire = dayjs(expirationDate);

  if (now.isAfter(expire)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = expire.diff(now, "second");

  const days = Math.floor(diff / (3600 * 24));
  const hours = Math.floor((diff % (3600 * 24)) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = Math.floor(diff % 60);

  return { days, hours, minutes, seconds };
};
