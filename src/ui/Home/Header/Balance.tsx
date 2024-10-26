// Balance.tsx
'use client';

import React from 'react';
import { FaCoins } from 'react-icons/fa';

interface BalanceProps {
    balance: number;
}

const Balance: React.FC<BalanceProps> = ({ balance }) => {
    return (
        <div className="flex items-center space-x-2">
            <FaCoins className="text-yellow-400" />
            <p className="text-sm">Số dư:</p>
            <p className="text-sm font-semibold text-green-500">
                {balance.toLocaleString('vi-VN', {
                    style: 'currency',
                    currency: 'VND'
                })}
            </p>
            <button
                className="ml-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                onClick={() => {
                    // Điều hướng đến trang nạp thêm
                    window.location.href = '/payment';
                }}
            >
                Nạp thêm
            </button>
        </div>
    );
};

export default Balance;