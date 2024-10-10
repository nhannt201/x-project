'use client'

import React from 'react';
import { FaCoins, FaServer } from 'react-icons/fa';

const Header: React.FC = () => {
    const balance = 1000000;
    const currentPlan = 'Gói Tiêu Chuẩn';

    return (
        <header className="flex flex-col md:flex-row justify-between items-center bg-gray-900 text-white p-4 space-y-4 md:space-y-0">
            {/* Tiêu đề nằm ở bên trái */}
            <a href="/">
                <h1 className="text-xl font-bold">X Builder</h1>
            </a>

            {/* Số dư, gói đăng ký và thông tin người dùng nằm ở bên phải */}
            <div className="flex flex-col md:flex-row items-center md:space-x-6 w-full md:w-auto">
                {/* Số dư */}
                <div className="flex flex-col md:flex-row items-center space-x-2 mt-4 md:mt-0 w-full md:w-auto">
                    <FaCoins className="text-yellow-400" />
                    <p className="text-sm md:text-lg">Số dư:</p>
                    <p className="text-sm md:text-lg font-semibold text-green-400" suppressHydrationWarning>
                        {balance.toLocaleString()} VND
                    </p>
                    <button className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 mt-2 md:mt-0">
                        Nạp thêm
                    </button>
                </div>

                <span className="mx-2 text-white hidden md:inline-block">|</span>

                {/* Gói đăng ký hiện tại */}
                <div className="flex flex-col md:flex-row items-center space-x-2 mt-2 md:mt-0 w-full md:w-auto">
                    <FaServer className="text-yellow-400" />
                    <p className="text-sm md:text-lg">Gói đăng ký:</p>
                    <p className="text-sm md:text-lg font-semibold text-yellow-400">
                        {currentPlan}
                    </p>
                    <button className="px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600 mt-2 md:mt-0">
                        Nâng cấp
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;