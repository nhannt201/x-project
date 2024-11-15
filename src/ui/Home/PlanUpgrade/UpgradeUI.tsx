"use client";

import { MouseEvent, useEffect, useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { PlanFeatures, PlanUpgradeResponse } from "@/types/user";
import { useMessageStore } from "@/stores/useMessageStore";
import {
  cancelPlanAction,
  upgradePlanAction,
} from "@/app/actions/usersActions";
import { useRouter } from "next/navigation";
import {
  calculateRefund,
  calculateTotal,
  calculateTotalWithRefund,
  formatVNPrice,
} from "@/utils/paymentUltils";
import { useUserContext } from "@/contexts/UserContext";

dayjs.extend(customParseFormat);
dayjs.locale("vi");

const featuresList: Array<{ name: string; key: keyof PlanFeatures }> = [
  { name: "Trỏ tên miền miễn phí", key: "freeDomain" },
  { name: "Tên miền phụ .uyu.vn", key: "uyuSubdomain" },
  { name: "Không giới hạn băng thông", key: "unlimitedBandwidth" },
  { name: "Lưu trữ (MB)", key: "storage" },
  { name: "Giới hạn thành phần mỗi trang", key: "componentLimit" },
  { name: "Số lượng website", key: "maxWebsites" },
  { name: "Component cơ bản", key: "basicComponents" },
  { name: "Component nâng cao", key: "advancedComponents" },
  { name: "Tái sử dụng component", key: "componentReuse" },
  { name: "Số trang", key: "pages" },
  { name: "Công cụ hỗ trợ SEO", key: "seoTools" },
];

function UpgradeUI({
  servicePackages,
}: {
  servicePackages: PlanUpgradeResponse[];
}) {
  const { balance, plan, expiration_date: expirationDate } = useUserContext();
  const setMessage = useMessageStore((state) => state.setMessage);

  const router = useRouter();

  const [selectedPackage, setSelectedPackage] =
    useState<PlanUpgradeResponse | null>(null);

  const [selectedMonths, setSelectedMonths] = useState<number>(1);

  const [currentPackage, setCurrentPackage] =
    useState<PlanUpgradeResponse>(plan);

  useEffect(() => {
    setCurrentPackage(plan);
  }, [plan, expirationDate]);

  useEffect(() => {
    // Kiểm tra ngày hết hạn mỗi khi component render
    const checkExpiration = () => {
      if (expirationDate && dayjs().isAfter(dayjs(expirationDate))) {
        // Chuyển sang gói miễn phí
        handleCancelPackage(true);
      }
    };

    checkExpiration();

    // Thêm interval để kiểm tra thường xuyên nếu cần
    const interval = setInterval(checkExpiration, 60000); // Kiểm tra mỗi phút

    return () => clearInterval(interval);
  }, [currentPackage]);

  const handleSelectPackage = (pkg: PlanUpgradeResponse) => {
    if (currentPackage.code !== "free") {
      setMessage({
        shown: true,
        message: "Bạn cần hủy gói hiện tại trước khi đăng ký gói mới.",
        severity: "warning",
        duration: 4000,
      });
      return;
    }
    setSelectedPackage(pkg);
    setSelectedMonths(1); // Đặt mặc định là 1 tháng, người dùng có thể chọn thêm
  };

  const handleRenewal = () => {
    if (currentPackage.code === "free") {
      setMessage({
        shown: true,
        message: "Bạn đang ở gói miễn phí. Không cần gia hạn.",
        severity: "warning",
        duration: 4000,
      });
      return;
    }
    setSelectedPackage(currentPackage);
    setSelectedMonths(1); // Đặt mặc định là 1 tháng, người dùng có thể chọn thêm
  };

  // Tạo hàm bọc để xử lý sự kiện onClick cho nút Hủy gói
  const handleCancelPackageClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    handleCancelPackage(false);
  };

  const handleCancelPackage = async (isAutoCancel: boolean = false) => {
    if (currentPackage.code === "free") return;

    const refund = calculateRefund(expirationDate!, currentPackage);

    if (refund > 0) {
      await cancelPlanAction();
      router.refresh();
    }

    // Đặt lại gói hiện tại thành Miễn phí
    setCurrentPackage(servicePackages.find((pkg) => pkg.code === "free")!);

    if (isAutoCancel) {
      setMessage({
        shown: true,
        message: `Gói đã hết hạn và được chuyển sang gói miễn phí.`,
        severity: "info",
        duration: 4000,
      });
    } else {
      setMessage({
        shown: true,
        message: `Hủy gói thành công! Bạn đã được hoàn lại ${formatVNPrice(refund)}.`,
        severity: "info",
        duration: 4000,
      });
    }
  };

  const handlePayment = async () => {
    if (!selectedPackage) return;

    const total = calculateTotalWithRefund(selectedPackage, selectedMonths);
    if (total > balance) {
      setMessage({
        shown: true,
        message: `Số dư không đủ. Bạn cần thêm ${formatVNPrice(
          total - balance,
        )} để thanh toán.`,
        severity: "error",
        duration: 4000,
      });
      return;
    }

    if (selectedPackage.documentId) {
      await upgradePlanAction({
        planCode: selectedPackage.code,
        selectedMonths,
      });
      router.refresh();
    }

    // Điều chỉnh thông báo thành công tùy theo trạng thái và số tháng
    if (currentPackage.code === "free") {
      // Đăng ký mới
      setMessage({
        shown: true,
        message: `Bạn đã đăng ký thành công gói ${selectedPackage.name} ${selectedMonths} tháng!`,
        severity: "success",
        duration: 4000,
      });
    } else {
      // Gia hạn
      setMessage({
        shown: true,
        message: `Bạn đã gia hạn thành công gói ${selectedPackage.name} ${selectedMonths} tháng!`,
        severity: "success",
        duration: 4000,
      });
    }

    setSelectedPackage(null);
    setSelectedMonths(1);
  };

  return (
    <div className="container mx-auto py-12 px-4 mb-12">
      <h1 className="text-4xl font-bold text-center mb-12 text-blue-600">
        Quản Lý Gói Dịch Vụ
      </h1>

      {/* Thông Tin Gói Hiện Tại */}
      <div className="mb-12">
        <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <p className="text-xl">
              <span className="font-semibold text-gray-700">Gói hiện tại:</span>{" "}
              <span className="text-blue-600">{currentPackage.name}</span>
            </p>
            <p className="text-xl">
              <span className="font-semibold text-gray-700">Ngày hết hạn:</span>{" "}
              <span className="text-blue-600" suppressHydrationWarning>
                {currentPackage.code !== "free"
                  ? dayjs(expirationDate).format("HH:mm:ss DD/MM/YYYY")
                  : "Không có hạn"}
              </span>
            </p>
          </div>
          {currentPackage.code !== "free" && (
            <div className="flex space-x-4 mt-4 md:mt-0">
              <button
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md"
                onClick={handleRenewal}
              >
                Gia hạn gói
              </button>
              <button
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md"
                onClick={handleCancelPackageClick}
              >
                Hủy gói
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bảng Các Gói Dịch Vụ */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg shadow-lg">
          <thead>
            <tr>
              <th className="px-6 py-4 border-b-2 border-gray-300 text-left text-gray-700">
                Đặc điểm
              </th>
              {servicePackages.map((pkg) => (
                <th
                  key={pkg.code}
                  className={`px-6 py-4 border-b-2 border-gray-300 text-center ${
                    currentPackage.code === pkg.code
                      ? "bg-blue-100 border-2 border-blue-500"
                      : "bg-gray-50 opacity-75"
                  }`}
                >
                  <div className="text-2xl font-semibold text-blue-600">
                    {pkg.name}
                  </div>
                  {pkg.priceMonthly > 0 ? (
                    <div className="text-lg text-gray-600">
                      {formatVNPrice(pkg.priceMonthly)} / tháng
                    </div>
                  ) : (
                    <div className="text-lg text-green-500">Miễn phí</div>
                  )}
                  <div className="text-sm text-gray-500">
                    Giá đã bao gồm VAT
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {featuresList.map((feature) => (
              <tr key={feature.key} className="hover:bg-gray-100">
                <td className="px-6 py-4 border-b border-gray-200 text-left text-gray-700">
                  {feature.name}
                </td>
                {servicePackages.map((pkg) => {
                  const value = pkg.features[feature.key];
                  let displayValue;

                  switch (feature.key) {
                    case "seoTools":
                      displayValue = value ? (
                        <FaCheck className="text-green-500 inline-block" />
                      ) : (
                        <FaTimes className="text-red-500 inline-block" />
                      );
                      break;
                    case "storage":
                      const formatValue = Number(value);
                      displayValue =
                        formatValue >= 1000
                          ? `${formatValue / 1000} GB`
                          : `${formatValue} MB`;
                      break;
                    case "componentLimit":
                      displayValue = value;
                      break;
                    default:
                      if (typeof value === "boolean") {
                        displayValue = value ? (
                          <FaCheck className="text-green-500 inline-block" />
                        ) : (
                          <FaTimes className="text-red-500 inline-block" />
                        );
                      } else {
                        displayValue = value;
                      }
                      break;
                  }

                  return (
                    <td
                      key={pkg.code}
                      className={`px-6 py-4 border-b border-gray-200 text-center ${
                        currentPackage.code !== pkg.code ? "opacity-75" : ""
                      }`}
                    >
                      {displayValue}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td className="px-6 py-4 border-b border-gray-200"></td>
              {servicePackages.map((pkg) => (
                <td
                  key={pkg.code}
                  className="px-6 py-4 border-b border-gray-200 text-center"
                >
                  {currentPackage.code ===
                  pkg.code ? null : currentPackage.code === "free" ? (
                    <button
                      className={`w-full py-2 px-4 rounded-lg text-white ${
                        pkg.code === "free"
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-500 hover:bg-blue-600"
                      } ${
                        selectedPackage && selectedPackage.code === pkg.code
                          ? "ring-2 ring-blue-300"
                          : ""
                      }`}
                      disabled={pkg.code === "free"}
                      onClick={() => handleSelectPackage(pkg)}
                    >
                      Chọn gói
                    </button>
                  ) : null}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Popup Thanh Toán */}
      {selectedPackage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-2xl overflow-y-auto max-h-full">
            <h2 className="font-bold text-3xl mb-6 text-blue-600">
              {currentPackage.code === "free" ? "Đăng Ký Gói" : "Gia Hạn Gói"}
            </h2>
            <div className="mb-6">
              <label className="block text-gray-700 text-lg font-semibold mb-2">
                Chọn số tháng đăng ký
              </label>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onChange={(e) => setSelectedMonths(Number(e.target.value))}
                value={selectedMonths}
              >
                <option value="1">1 tháng</option>
                <option value="3">3 tháng</option>
                <option value="6">6 tháng</option>
                <option value="12">12 tháng</option>
                <option value="24">24 tháng</option>
                <option value="36">36 tháng</option>
              </select>
            </div>
            <div className="mb-6">{/* Bỏ ô nhập mã giảm giá */}</div>
            <div className="mb-6">
              {currentPackage.code === "free" ? (
                // Đăng ký gói mới
                <>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Gói đăng ký:
                    </span>{" "}
                    <span className="text-blue-600">
                      {selectedPackage.name}
                    </span>
                  </p>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Số tháng đăng ký:
                    </span>{" "}
                    <span className="text-blue-600">
                      {selectedMonths} tháng
                    </span>
                  </p>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Số tiền phải trả:
                    </span>{" "}
                    <span className="text-blue-600">
                      {formatVNPrice(
                        calculateTotal(selectedPackage, selectedMonths),
                      )}
                    </span>
                  </p>
                  <p className="text-xl font-semibold text-blue-600">
                    Tổng tiền thanh toán:{" "}
                    {formatVNPrice(
                      calculateTotalWithRefund(selectedPackage, selectedMonths),
                    )}
                  </p>
                </>
              ) : (
                // Gia hạn gói hiện tại
                <>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Gói hiện tại:
                    </span>{" "}
                    <span className="text-blue-600">{currentPackage.name}</span>
                  </p>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Ngày hết hạn hiện tại:
                    </span>{" "}
                    <span className="text-blue-600">
                      {expirationDate
                        ? dayjs(expirationDate).format("DD/MM/YYYY HH:mm:ss")
                        : "Không có hạn"}
                    </span>
                  </p>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Số tháng gia hạn:
                    </span>{" "}
                    <span className="text-blue-600">
                      {selectedMonths} tháng
                    </span>
                  </p>
                  <p className="text-lg mb-2">
                    <span className="font-semibold text-gray-700">
                      Số tiền phải trả thêm:
                    </span>{" "}
                    <span className="text-blue-600">
                      {formatVNPrice(
                        calculateTotal(selectedPackage, selectedMonths),
                      )}
                    </span>
                  </p>
                  <p className="text-xl font-semibold text-blue-600">
                    Tổng tiền thanh toán:{" "}
                    {formatVNPrice(
                      calculateTotalWithRefund(selectedPackage, selectedMonths),
                    )}
                  </p>
                </>
              )}
            </div>
            <div className="flex justify-end space-x-6">
              <button
                className={`bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md ${
                  calculateTotalWithRefund(selectedPackage, selectedMonths) >
                  balance
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                onClick={handlePayment}
                disabled={
                  calculateTotalWithRefund(selectedPackage, selectedMonths) >
                  balance
                }
              >
                Thanh toán
              </button>
              <button
                className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md"
                onClick={() => {
                  setSelectedPackage(null);
                }}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UpgradeUI;
