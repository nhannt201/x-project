// src/app/history/[paymentId]/details/page.tsx
'use client';

import { FaCheckCircle, FaTimesCircle, FaHourglassHalf } from 'react-icons/fa';
import Link from 'next/link';
import _isEmpty from 'lodash/isEmpty';
import { PaymentInvoice } from '@/types/payment';
import { useRouter } from 'next/navigation';
import { cancelInvoice, checkPaymentId } from '@/app/actions/paymentActions';

const PaymentDetailPage = ({ payment }: { payment: PaymentInvoice }) => {
    const route = useRouter()
    if (_isEmpty(payment)) {
        return <div className="min-h-screen flex items-center justify-center">Không tìm thấy giao dịch.</div>;
    }

    const amountFormatted = payment.amount.toLocaleString('vi-VN', {
        style: 'currency',
        currency: 'VND',
    });
    const createdAtFormatted = new Date(payment.createdAt).toLocaleString('vi-VN');
    const transactionName = payment.types === 'in' ? `Gói dịch vụ trả trước ${amountFormatted}` : 'Thanh toán dịch vụ';

    const VAT = payment.amount * 0.1; // Tính VAT 10%
    const totalWithVAT = payment.types === 'in' ? payment.amount + VAT : payment.amount; // Tổng cộng sau khi thêm VAT
    const VATFormatted = VAT.toLocaleString('vi-VN', {
        style: 'currency',
        currency: 'VND',
    });
    const totalWithVATFormatted = totalWithVAT.toLocaleString('vi-VN', {
        style: 'currency',
        currency: 'VND',
    });

    const status = payment.isCancelled
        ? 'Đã Hủy'
        : payment.hasPaid
            ? 'Đã Thanh Toán'
            : 'Đang Chờ Thanh Toán';

    let statusDisplay;
    if (payment.isCancelled) {
        statusDisplay = (
            <span className="text-red-500 flex items-center text-lg">
                <FaTimesCircle className="mr-2" /> {status}
            </span>
        );
    } else if (payment.hasPaid) {
        statusDisplay = (
            <span className="text-green-500 flex items-center text-lg">
                <FaCheckCircle className="mr-2" /> {status}
            </span>
        );
    } else {
        statusDisplay = (
            <span className="text-yellow-500 flex items-center text-lg">
                <FaHourglassHalf className="mr-2" /> {status}
            </span>
        );
    }

    const handleReCheck = async () => {
        await checkPaymentId(payment.paymentId);
        route.refresh()
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white shadow-lg rounded-lg w-full max-w-4xl">
                {/* Header Hóa Đơn */}
                <div className="flex justify-between items-start border-b p-6">
                    <div className="flex items-start space-x-4">
                        {/* Logo Công Ty */}
                        <img
                            src="https://i.imgur.com/a41hGMM.jpeg"
                            alt="5Canh Softtech"
                            className="h-16 w-16 object-contain"
                        />
                        <div className="text-sm">
                            <h1 className="font-bold">CÔNG TY TNHH CÔNG NGHỆ PHẦN MỀM 5CANH</h1>
                            <p>MST: 1402199210</p>
                            <p>Địa chỉ: Số 243, Tổ 7, Ấp 4, Xã Bình Hàng Trung, Huyện Cao Lãnh, Đồng Tháp</p>
                            <p>
                                Điện thoại: 0858449469 | Email: <a href="mailto:hello@5canh.com" className="text-blue-500 underline">hello@5canh.com</a> | <a href="https://5canh.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">5canh.com</a>
                            </p>
                        </div>
                    </div>
                    <div className="text-right text-sm">
                        <h2 className="font-semibold">Hóa Đơn</h2>
                        <p>Mã GD: #{payment.paymentId}</p>
                        <p>Ngày: {createdAtFormatted}</p>
                    </div>
                </div>

                {/* Nội Dung Hóa Đơn */}
                <div className="p-6">
                    {/* Thông Tin Giao Dịch */}
                    <div className="flex justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold mb-2">Thông Tin Giao Dịch</h3>
                            <p><span className="font-semibold">Tên:</span> {_isEmpty(payment.note) ? transactionName : payment.note}</p>
                            <p><span className="font-semibold">Loại:</span> {payment.types === 'in' ? 'Tiền Vào' : 'Tiền Ra'}</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold mb-2">Trạng Thái</h3>
                            {statusDisplay}
                        </div>
                    </div>

                    {/* Bảng Chi Tiết Giao Dịch */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full border">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="py-2 px-4 border text-center">STT</th>
                                    <th className="py-2 px-4 border">Mô Tả</th>
                                    <th className="py-2 px-4 border text-right">Số Tiền (VND)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="py-2 px-4 border text-center">1</td>
                                    <td className="py-2 px-4 border">{_isEmpty(payment.note) ? transactionName : payment.note}</td>
                                    <td className="py-2 px-4 border text-right">{amountFormatted}</td>
                                </tr>
                                {/* Hàng VAT */}
                                {payment.types === "in" && <tr>
                                    <td className="py-2 px-4 border text-center">2</td>
                                    <td className="py-2 px-4 border">VAT (10%)</td>
                                    <td className="py-2 px-4 border text-right">{VATFormatted}</td>
                                </tr>}
                            </tbody>
                        </table>
                    </div>

                    {/* Tổng Thanh Toán */}
                    <div className="flex justify-end mt-6">
                        <div className="w-1/3">
                            <div className="flex justify-between py-2 border-t">
                                <span className="font-semibold">Tổng Cộng:</span>
                                <span className="font-semibold">{totalWithVATFormatted}</span>
                            </div>
                            <div className="flex justify-between py-2 border-t">
                                <span className="font-semibold">Trạng Thái:</span>
                                <span>{status}</span>
                            </div>
                        </div>
                    </div>

                    {/* Phần Nút Hành Động */}
                    <div className="mt-8 flex justify-end space-x-4">
                        <Link href="/history" className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 text-sm">
                            Quay lại
                        </Link>
                        {(!payment.hasPaid && !payment.isCancelled) ? (
                            <>
                                <button
                                    onClick={handleReCheck}
                                    className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-400 transition duration-200 text-sm"
                                >
                                    Kiểm tra lại giao dịch
                                </button>
                                <button
                                    onClick={async () => {
                                        await cancelInvoice(payment.paymentId)
                                        route.refresh()
                                    }}
                                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-400 transition duration-200 text-sm"
                                >
                                    Hủy đơn
                                </button></>

                        ) : (
                            <>
                                <Link href="/payment" className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition duration-200 text-sm">
                                    Nạp thêm
                                </Link>
                                {payment.hasPaid && payment.types === "in" && (
                                    <Link href={`/einvoice/${payment.paymentId}/view`} target="_blank" className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition duration-200 text-sm"
                                    >
                                        Xem và tải xuống hóa đơn
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Footer Hóa Đơn */}
                <div className="border-t p-4 text-center text-gray-600 text-xs">
                    © {new Date().getFullYear()} CÔNG TY TNHH CÔNG NGHỆ PHẦN MỀM 5CANH. Bảo lưu mọi quyền.
                </div>
            </div>
        </div>
    );
};

export default PaymentDetailPage;
