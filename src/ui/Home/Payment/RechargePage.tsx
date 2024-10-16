'use client';

import { checkPaymentId } from '@/app/actions/paymentActions';
import { PaymentConfig } from '@/types/payment';
import { generateTransactionCode } from '@/utils/paymentUltils';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaMoneyBillWave, FaCheckCircle, FaHeadset } from 'react-icons/fa';


function RechargePage({ config }: { config: PaymentConfig }) {
    const { bank_name: accountHolder, bank_number: accountNumber, amounts, countdown_seconds } = config
    const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
    const [transactionCode, setTransactionCode] = useState<string>('');
    const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
    const [countdown, setCountdown] = useState<number>(countdown_seconds);
    const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
    const [transactionCompleted, setTransactionCompleted] = useState<boolean>(false);
    const [apiIntervalId, setApiIntervalId] = useState<NodeJS.Timeout | null>(null);
    const [imageLoaded, setImageLoaded] = useState<boolean>(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
    const paymentId = generateTransactionCode()

    const route = useRouter()

    const handleTopUp = () => {
        if (!selectedAmount) return;
        const code = paymentId;
        setTransactionCode(code);
        const url = `https://img.vietqr.io/image/MB-${accountNumber}-compact.png?amount=${selectedAmount}&addInfo=${code}`;
        setQrCodeUrl(url);
        setImageLoaded(false); // Reset trạng thái ảnh chưa tải
        startCountdown();
        startApiCheck();
    };

    const startCountdown = () => {
        setCountdown(1200);
        if (intervalId) clearInterval(intervalId);
        const id = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(id);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        setIntervalId(id);
    };

    const startApiCheck = () => {
        if (apiIntervalId) clearInterval(apiIntervalId);
        const id = setInterval(() => {
            checkTransactionStatus();
        }, 30000);
        setApiIntervalId(id);
    };

    const checkTransactionStatus = async () => {
        if (selectedAmount === null) {
            cancelTransaction()
            return;
        }

        const paid = await checkPaymentId(paymentId, selectedAmount);
        if (paid) {
            setTransactionCompleted(true);
            cancelTransaction()
            route.refresh()
        }
    };

    const confirmCancelTransaction = () => {
        setShowCancelConfirm(true);
    };

    const cancelTransaction = () => {
        setTransactionCode('');
        setQrCodeUrl('');
        setCountdown(0);
        setSelectedAmount(null); // Thêm dòng này
        setShowCancelConfirm(false);
        if (intervalId) clearInterval(intervalId);
        if (apiIntervalId) clearInterval(apiIntervalId);
    };


    const handleSupport = () => {
        // Chuyển hướng đến trang hỗ trợ hoặc mở cửa sổ chat hỗ trợ
        window.location.href = '/support';
    };

    const resetTransaction = () => {
        setTransactionCode('');
        setQrCodeUrl('');
        setCountdown(0);
        setSelectedAmount(null);
        setTransactionCompleted(false);
    };

    useEffect(() => {
        return () => {
            if (intervalId) clearInterval(intervalId);
            if (apiIntervalId) clearInterval(apiIntervalId);
        }
    }, [intervalId, apiIntervalId]);

    return (
        <div className="flex flex-col items-center justify-center bg-gray-100 min-h-screen text-black">
            {!transactionCode ? (
                <div className="w-full max-w-md p-4">
                    <h1 className="text-2xl font-bold mb-4">Nạp tiền vào tài khoản</h1>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        {amounts.map(amount => (
                            <button
                                key={amount.value}
                                onClick={() => setSelectedAmount(amount.value)}
                                className={`p-4 border rounded flex items-center justify-center space-x-2 ${selectedAmount === amount.value ? 'border-black' : 'border-gray-300'
                                    }`}
                            >
                                <FaMoneyBillWave />
                                <span>{amount.label}</span>
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={handleTopUp}
                        className="w-full p-4 bg-black text-white rounded disabled:opacity-50"
                        disabled={!selectedAmount}
                    >
                        Nạp
                    </button>
                </div>
            ) : transactionCompleted ? (
                <div className="flex flex-col items-center p-4">
                    <FaCheckCircle className="text-green-500 text-6xl mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Giao dịch hoàn tất!</h2>
                    <p className="mb-2">Mã giao dịch: {transactionCode}</p>
                    <p className="mb-4">Bạn đã nạp thành công {selectedAmount?.toLocaleString()} VND vào tài khoản.</p>
                    <div className="flex space-x-4">
                        <button
                            onClick={resetTransaction}
                            className="px-4 py-2 bg-black text-white rounded"
                        >
                            Nạp thêm
                        </button>
                        <button
                            onClick={() => window.location.href = '/history-order'}
                            className="px-4 py-2 bg-gray-300 text-black rounded"
                        >
                            Xem lịch sử giao dịch
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col md:flex-row items-center p-4">
                    <div className="md:w-1/1 p-4 flex items-center justify-center">
                        {!imageLoaded && (
                            // Skeleton loading
                            <div className="w-80 h-80 bg-gray-200 animate-pulse"></div>
                        )}
                        <img
                            src={qrCodeUrl}
                            alt="QR Code"
                            className={`max-w-sm max-h-sm ${!imageLoaded ? 'hidden' : 'block'}`}
                            onLoad={() => setImageLoaded(true)}
                        />
                    </div>
                    <div className="md:w-1/1 p-4">
                        <h2 className="text-xl font-bold mb-2">Thông tin chuyển khoản</h2>
                        <p><strong>Chủ tài khoản:</strong> {accountHolder}</p>
                        <p><strong>Số tài khoản:</strong> {accountNumber}</p>
                        <p><strong>Nội dung CK:</strong> {transactionCode}</p>
                        <p><strong>Số tiền:</strong> {selectedAmount?.toLocaleString()} VND</p>
                        <div className="mt-4">
                            <div className="relative w-full h-4 bg-gray-300 rounded">
                                <div
                                    className="absolute top-0 left-0 h-4 bg-black rounded"
                                    style={{ width: `${((1200 - countdown) / 1200) * 100}%` }}
                                ></div>
                            </div>
                            <p className="mt-2">Vui lòng hoàn thành giao dịch trong {Math.floor(countdown / 60)} phút {countdown % 60} giây</p>
                        </div>
                        <div className="mt-4 flex space-x-4">
                            <button
                                onClick={confirmCancelTransaction}
                                className="px-4 py-2 bg-red-500 text-white rounded"
                            >
                                Hủy giao dịch
                            </button>
                            <button
                                onClick={handleSupport}
                                className="px-4 py-2 bg-blue-500 text-white rounded flex items-center space-x-2"
                            >
                                <FaHeadset />
                                <span>Hỗ trợ</span>
                            </button>
                        </div>
                    </div>
                    {/* Modal xác nhận hủy giao dịch */}
                    {showCancelConfirm && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <div className="bg-white rounded p-6 w-11/12 max-w-md">
                                <h3 className="text-xl font-bold mb-4">Xác nhận hủy giao dịch</h3>
                                <p className="mb-4">
                                    Nếu bạn đã chuyển khoản, vui lòng không hủy. Giao dịch có thể bị mất sau khi hủy, bạn có chắc chắn muốn hủy chứ?
                                </p>
                                <div className="flex justify-end space-x-4">
                                    <button
                                        onClick={() => setShowCancelConfirm(false)}
                                        className="px-4 py-2 bg-gray-300 text-black rounded"
                                    >
                                        Quay lại
                                    </button>
                                    <button
                                        onClick={cancelTransaction}
                                        className="px-4 py-2 bg-red-500 text-white rounded"
                                    >
                                        Hủy giao dịch
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default RechargePage;
