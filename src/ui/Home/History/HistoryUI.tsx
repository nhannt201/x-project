"use client";

import { PaymentInvoice } from "@/types/payment";
import { useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaInfoCircle,
  FaInbox,
} from "react-icons/fa";
import Link from "next/link";
import { formatVNPrice } from "@/utils/paymentUltils";
import _pick from "lodash/pick";

const PaymentHistoryPage = ({
  history: payments,
}: {
  history: PaymentInvoice[];
}) => {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const totalPages = Math.ceil(payments.length / pageSize);

  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedPayments = sortedPayments.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
  };

  const handleExportCSV = () => {
    const headers = [
      "Mã Thanh Toán",
      "Số Tiền",
      "Trạng Thái",
      "Loại",
      "Tên Giao Dịch",
      "Ngày Tạo",
    ];
    const rows = sortedPayments.map((payment) => {
      const createdAt = new Date(payment.createdAt).toLocaleString("vi-VN");
      const amount = payment.amount.toLocaleString("vi-VN", {
        style: "currency",
        currency: "VND",
      });
      const status = payment.isCancelled
        ? "Đã Hủy"
        : payment.hasPaid
          ? "Đã Thanh Toán"
          : "Đang Chờ Thanh Toán";
      const type = payment.types === "in" ? "Tiền Vào" : "Tiền Ra";
      const transactionName =
        payment.types === "in" && !payment.isRefund
          ? "Nạp tiền vào hệ thống UYU"
          : (payment.note ?? "Thanh toán dịch vụ");
      return [
        payment.paymentId,
        amount,
        status,
        type,
        transactionName,
        createdAt,
      ];
    });

    // Thêm BOM vào đầu nội dung CSV để hỗ trợ tiếng Việt trong Excel
    const BOM = "\uFEFF";
    const csvContent =
      BOM +
      [headers, ...rows]
        .map((e) =>
          e.map((field) => `"${field.replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", "payment_history.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const newArrs = sortedPayments.map((payment) => {
      return _pick(payment, [
        "paymentId",
        "amount",
        "hasPaid",
        "createdAt",
        "isCancelled",
        "types",
        "isRefund",
        "note",
      ]);
    });
    const dataStr = JSON.stringify(newArrs, null, 2);
    const blob = new Blob([dataStr], {
      type: "application/json;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", "payment_history.json");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Thêm hằng số để ẩn/hiển thị cột VAT
  const includeTax = false; // true: hiển thị VAT, false: ẩn VAT

  return (
    <div className="min-h-screen bg-gray-100 p-8 pr-20">
      {/* Header and Export Buttons */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Lịch Sử Giao dịch</h1>
        {payments.length > 0 && (
          <div className="flex space-x-4">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-blue-600 text-white rounded flex items-center"
            >
              <FaInfoCircle className="mr-1" /> Xuất CSV
            </button>
            <button
              onClick={handleExportJSON}
              className="px-4 py-2 bg-green-600 text-white rounded flex items-center"
            >
              <FaInfoCircle className="mr-1" /> Xuất JSON
            </button>
          </div>
        )}
      </div>

      {paginatedPayments.length === 0 ? (
        // Hiển thị thông báo khi không có lịch sử giao dịch
        <div className="flex flex-col items-center justify-center bg-white shadow rounded-lg p-8">
          <FaInbox className="text-6xl text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">
            Chưa có lịch sử giao dịch nào.
          </h2>
          <p className="text-gray-500 mt-2">
            Bắt đầu thực hiện giao dịch để xem lịch sử của bạn.
          </p>
          {/* Nếu có một hành động cụ thể, bạn có thể thêm nút ở đây, ví dụ: */}
          {/* <Link href="/payment">
            <a className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Thực Hiện Giao Dịch</a>
          </Link> */}
        </div>
      ) : (
        // Hiển thị bảng khi có dữ liệu
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <table className="min-w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Mã Thanh Toán
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tên Giao Dịch
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Số Tiền
                </th>
                {includeTax && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    VAT
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Trạng Thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Ngày Tạo
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {paginatedPayments.map((payment) => {
                const createdAt = new Date(payment.createdAt);
                const amountFormatted = formatVNPrice(payment.amount);
                const VATFormatted = formatVNPrice(
                  payment.types === "in" && !payment.isRefund
                    ? (payment.amount * 10) / 100
                    : 0,
                );
                const createdAtFormatted = createdAt.toLocaleString("vi-VN");
                const transactionName =
                  payment.types === "in" && !payment.isRefund
                    ? `Gói dịch vụ trả trước ${amountFormatted}`
                    : (payment.note ?? "Thanh toán dịch vụ");

                let statusDisplay;
                if (payment.isCancelled) {
                  statusDisplay = (
                    <span className="text-red-500 flex items-center">
                      <FaTimesCircle className="mr-1" /> Đã Hủy
                    </span>
                  );
                } else if (payment.hasPaid) {
                  statusDisplay = (
                    <span className="text-green-500 flex items-center">
                      <FaCheckCircle className="mr-1" /> Đã Thanh Toán
                    </span>
                  );
                } else {
                  statusDisplay = (
                    <span className="text-yellow-500 flex items-center">
                      <FaHourglassHalf className="mr-1" /> Đang Chờ Thanh Toán
                    </span>
                  );
                }

                return (
                  <tr key={payment.id} className="border-b">
                    <td className="px-6 py-4 text-sm text-blue-600 hover:underline">
                      <Link href={`/history/${payment.documentId}/details`}>
                        {payment.paymentId}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {transactionName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {amountFormatted}
                    </td>
                    {includeTax && (
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {VATFormatted}
                      </td>
                    )}
                    <td className="px-6 py-4 text-sm">{statusDisplay}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {createdAtFormatted}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center p-4 bg-gray-200">
            <button
              onClick={handlePrevPage}
              disabled={page === 1}
              className={`px-4 py-2 bg-gray-800 text-white rounded ${
                page === 1
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-700"
              }`}
            >
              Trang Trước
            </button>
            <span>
              Trang {page} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={page === totalPages}
              className={`px-4 py-2 bg-gray-800 text-white rounded ${
                page === totalPages
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-700"
              }`}
            >
              Trang Tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentHistoryPage;
