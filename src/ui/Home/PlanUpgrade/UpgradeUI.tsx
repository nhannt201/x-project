"use client";

import { MouseEvent, useEffect, useState } from "react";
import {
  FaCheck,
  FaTimes,
  FaRegAddressCard,
  FaRegCalendarAlt,
  FaRegClock,
  FaMoneyBill,
} from "react-icons/fa";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { PlanFeatures, PlanUpgradeResponse } from "@/types/user";
import { useMessageStore } from "@/stores/useMessageStore";
import { cancelPlanAction, upgradePlanAction } from "@/actions/usersActions";
import { useRouter } from "next/navigation";
import {
  calculateRefund,
  calculateTotal,
  calculateTotalWithRefund,
  formatVNPrice,
  calculateTimeRemaining,
} from "@/utils/paymentUltils";
import { useUserContext } from "@/contexts/UserContext";

import _uniqWith from "lodash/uniqWith";
import _isEqual from "lodash/isEqual";
import { encryptData } from "@/utils/rsaClientUtils";
import { sendGTMEvent } from "@next/third-parties/google";

dayjs.extend(customParseFormat);
dayjs.locale("vi");

const featuresList: Array<{ name: string; key: keyof PlanFeatures }> = [
  { name: "Trỏ tên miền miễn phí", key: "freeDomain" },
  { name: "Tên miền phụ .uyu.vn", key: "uyuSubdomain" },
  { name: "Không giới hạn băng thông", key: "unlimitedBandwidth" },
  { name: "Lưu trữ", key: "storage" },
  { name: "Số trang", key: "pages" },
  { name: "Giới hạn thành phần mỗi trang", key: "componentLimit" },
  { name: "Số lượng website", key: "maxWebsites" },
  { name: "Xuất PDF/PNG", key: "exportMedia" },
  { name: "Component cơ bản", key: "basicComponents" },
  { name: "Component nâng cao", key: "advancedComponents" },
  { name: "Tái sử dụng component", key: "componentReuse" },
  { name: "Công cụ hỗ trợ SEO", key: "seoTools" },
  { name: "Không quảng cáo", key: "noAds" },
  { name: "Tính năng nâng cao", key: "advancedFeatures" },
  { name: "Tính năng thử nghiệm", key: "previewFeatures" },
];

function UpgradeUI({
  servicePackages,
}: {
  servicePackages: PlanUpgradeResponse[];
}) {
  const {
    balance,
    plan,
    expiration_date: expirationDate,
    start_plan_date: startDate,
    publicKey,
  } = useUserContext();
  const setMessage = useMessageStore((state) => state.setMessage);

  const router = useRouter();

  const allPlans = _uniqWith([...servicePackages, plan], _isEqual);

  const [selectedPackage, setSelectedPackage] =
    useState<PlanUpgradeResponse | null>(null);

  const [selectedMonths, setSelectedMonths] = useState<number>(1);

  const [currentPackage, setCurrentPackage] =
    useState<PlanUpgradeResponse>(plan);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const [timeRemaining, setTimeRemaining] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Thêm state để lưu trữ số tiền hoàn lại
  const [refundAmount, setRefundAmount] = useState<number>(0);

  useEffect(() => {
    setCurrentPackage(plan);
  }, [plan, expirationDate]);

  useEffect(() => {
    // Cập nhật thời gian còn lại, số tiền hoàn lại và kiểm tra ngày hết hạn mỗi giây
    const updateTimeRefundAndCheckExpiration = () => {
      if (currentPackage.code !== "free" && expirationDate && startDate) {
        // Cập nhật thời gian còn lại
        setTimeRemaining(calculateTimeRemaining(expirationDate));

        // Tính toán số tiền hoàn lại
        const refund = calculateRefund(
          startDate,
          expirationDate,
          currentPackage,
        );
        setRefundAmount(refund);

        // Kiểm tra ngày hết hạn
        if (dayjs().isAfter(dayjs(expirationDate))) {
          handleCancelPackage(true);
        }
      }
    };

    updateTimeRefundAndCheckExpiration();

    const interval = setInterval(updateTimeRefundAndCheckExpiration, 1000); // Cập nhật mỗi giây

    return () => clearInterval(interval);
  }, [currentPackage, expirationDate, startDate]);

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
    sendGTMEvent({
      event: "btnSelectPackage",
      value: `clicked_select_package_${pkg.code}`,
    });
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
    sendGTMEvent({
      event: "btnRenewalPackage",
      value: `clicked_renewal_package_${currentPackage.code}`,
    });
  };

  // Sửa hàm handleCancelPackageClick để mở modal xác nhận
  const handleCancelPackageClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsConfirmOpen(true);
    sendGTMEvent({
      event: "btnCancelPackage",
      value: `clicked_open_cancel_package`,
    });
  };

  const confirmCancelPackage = async () => {
    setIsConfirmOpen(false);
    await handleCancelPackage(false);
    sendGTMEvent({
      event: "btnCancelPackage",
      value: `clicked_confirm_cancel_package`,
    });
  };

  const closeConfirmModal = () => {
    setIsConfirmOpen(false);
    sendGTMEvent({
      event: "btnCancelPackage",
      value: `clicked_close_cancel_package`,
    });
  };

  const handleCancelPackage = async (isAutoCancel: boolean = false) => {
    if (currentPackage.code === "free") return;

    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang hủy gói...",
    });

    const refund = calculateRefund(startDate!, expirationDate!, currentPackage);

    await cancelPlanAction();

    sendGTMEvent({
      event: "btnCancelPackage",
      value: `cancel_package_${currentPackage.code}_success`,
    });

    router.refresh();

    if (!isAutoCancel) {
      setMessage({
        shown: true,
        message: `Hủy gói thành công! Bạn đã được hoàn lại ${formatVNPrice(refund)}.`,
        severity: "success",
        duration: 4000,
        shownBackdrop: false,
      });
    }
  };

  const handlePayment = async () => {
    if (!selectedPackage) return;

    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang thực hiện thanh toán...",
    });

    const total = calculateTotalWithRefund(selectedPackage, selectedMonths);
    if (total > balance) {
      setMessage({
        shown: true,
        message: `Số dư không đủ. Bạn cần thêm ${formatVNPrice(
          total - balance,
        )} để thanh toán.`,
        severity: "error",
        duration: 4000,
        shownBackdrop: false,
      });
      return;
    }

    if (selectedPackage.documentId) {
      const data = encryptData(publicKey, {
        planCode: selectedPackage.code,
        selectedMonths,
      });
      await upgradePlanAction(data);
      sendGTMEvent({
        event: "btnUpgradePackage",
        value: `clicked_upgrade_package_${selectedPackage.code}_success`,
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
        shownBackdrop: false,
      });
    } else {
      // Gia hạn
      setMessage({
        shown: true,
        message: `Bạn đã gia hạn thành công gói ${selectedPackage.name} ${selectedMonths} tháng!`,
        severity: "success",
        duration: 4000,
        shownBackdrop: false,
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
        <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            {/* Tên Gói */}
            <FaRegAddressCard className="text-blue-600 text-2xl" />
            <div>
              <p className="text-lg font-semibold text-gray-700">
                Gói hiện tại
              </p>
              <p className="text-blue-600">{currentPackage.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Ngày Hết Hạn */}
            <FaRegCalendarAlt className="text-blue-600 text-2xl" />
            <div>
              <p className="text-lg font-semibold text-gray-700">
                Ngày hết hạn
              </p>
              <p className="text-blue-600">
                {currentPackage.code !== "free"
                  ? dayjs(expirationDate).format("DD/MM/YYYY HH:mm:ss")
                  : "Không có hạn"}
              </p>
            </div>
          </div>
          {currentPackage.code !== "free" && expirationDate && (
            <>
              <div className="flex items-center space-x-4">
                {/* Số Ngày, Giờ và Phút Còn Lại */}
                <FaRegClock className="text-blue-600 text-2xl" />
                <div>
                  <p className="text-lg font-semibold text-gray-700">Còn lại</p>
                  <p className="text-blue-600">
                    {timeRemaining.days} ngày {timeRemaining.hours} giờ{" "}
                    {timeRemaining.minutes} phút {timeRemaining.seconds} giây
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                {/* Số Tiền Hoàn Lại */}
                <FaMoneyBill className="text-blue-600 text-2xl" />
                <div>
                  <p className="text-lg font-semibold text-gray-700">
                    Số tiền còn lại
                  </p>
                  <p className="text-blue-600">{formatVNPrice(refundAmount)}</p>
                </div>
              </div>
            </>
          )}
          {currentPackage.code !== "free" && (
            <div className="flex space-x-4">
              {currentPackage.can_renewal && (
                <button
                  className="flex items-center bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-colors duration-300"
                  onClick={handleRenewal}
                >
                  <FaRegCalendarAlt className="mr-2" />
                  Gia hạn gói
                </button>
              )}
              <button
                className="flex items-center bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition-colors duration-300"
                onClick={handleCancelPackageClick}
              >
                <FaTimes className="mr-2" />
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
              {allPlans.map((pkg) => (
                <th
                  key={pkg.code}
                  className={`px-6 py-4 border-b-2 border-gray-300 text-center ${
                    currentPackage.code === pkg.code
                      ? "bg-blue-100 border-2 border-blue-500"
                      : "bg-gray-50 hover:bg-gray-100 transition-colors duration-300"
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
                {allPlans.map((pkg) => {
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
              {allPlans.map((pkg) => (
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
                          : "bg-blue-500 hover:bg-blue-600 transition-colors duration-300"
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
                className={`bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition-colors duration-300 ${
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
                className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition-colors duration-300"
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

      {/* Modal Xác Nhận Hủy Gói */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Xác nhận hủy gói
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn hủy gói{" "}
              <span className="font-semibold text-blue-600">
                {currentPackage.name}
              </span>{" "}
              không?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                className="flex items-center bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded"
                onClick={confirmCancelPackage}
              >
                <FaTimes className="mr-2" />
                Xác nhận
              </button>
              <button
                className="flex items-center bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded"
                onClick={closeConfirmModal}
              >
                <FaCheck className="mr-2" />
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
