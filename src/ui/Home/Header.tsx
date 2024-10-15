'use client'

import React, { useState, useRef, useEffect } from 'react';
import { FaCoins, FaBell, FaSignOutAlt, FaCog, FaArrowUp } from 'react-icons/fa';

const Header: React.FC = () => {
    const [isAvatarPopoverOpen, setIsAvatarPopoverOpen] = useState(false);
    const [isNotificationPopoverOpen, setIsNotificationPopoverOpen] = useState(false);

    const balance = 1000000;
    const email = 'user@example.com';
    const name = 'Nguyen Van A';
    const subscriptionPlan = 'Gói Tiêu Chuẩn';
    const avatarUrl = ''; // Đường dẫn đến ảnh avatar nếu có
    const avatarLetter = email.charAt(0).toUpperCase();

    const avatarRef = useRef<HTMLButtonElement>(null);
    const avatarPopoverRef = useRef<HTMLDivElement>(null);
    const notificationRef = useRef<HTMLButtonElement>(null);
    const notificationPopoverRef = useRef<HTMLDivElement>(null);

    const handleClickOutside = (event: MouseEvent) => {
        if (
            isAvatarPopoverOpen &&
            avatarPopoverRef.current &&
            !avatarPopoverRef.current.contains(event.target as Node) &&
            avatarRef.current &&
            !avatarRef.current.contains(event.target as Node)
        ) {
            setIsAvatarPopoverOpen(false);
        }

        if (
            isNotificationPopoverOpen &&
            notificationPopoverRef.current &&
            !notificationPopoverRef.current.contains(event.target as Node) &&
            notificationRef.current &&
            !notificationRef.current.contains(event.target as Node)
        ) {
            setIsNotificationPopoverOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    });

    // Dữ liệu thông báo mẫu
    const notifications = [
        { id: 1, message: 'Thông báo 1: Bạn có tin nhắn mới.' },
        { id: 2, message: 'Thông báo 2: Tài khoản của bạn đã được cập nhật.' },
        { id: 3, message: 'Thông báo 3: Gói dịch vụ của bạn sắp hết hạn.' },
    ];

    return (
        <header className="relative flex justify-between items-center bg-gray-900 text-white px-4 py-2">
            {/* Tiêu đề và số dư */}
            <div className="flex items-center space-x-6">
                <a href="/">
                    <h1 className="text-xl font-bold">UYU</h1>
                </a>
                {/* Hiển thị số dư */}
                <div className="flex items-center space-x-2">
                    <FaCoins className="text-yellow-400" />
                    <p className="text-sm">Số dư:</p>
                    <p className="text-sm font-semibold text-green-500" suppressHydrationWarning>
                        {balance.toLocaleString()} VND
                    </p>
                    <button className="ml-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
                        Nạp thêm
                    </button>
                </div>
            </div>

            {/* Nút cài đặt, thông báo và avatar */}
            <div className="flex items-center space-x-3">
                {/* Nút cài đặt */}
                <a href="/account/settings" className="focus:outline-none">
                    <FaCog className="text-xl hover:text-gray-400" />
                </a>

                {/* Nút thông báo */}
                <div className="relative">
                    <button
                        ref={notificationRef}
                        onClick={() => setIsNotificationPopoverOpen(!isNotificationPopoverOpen)}
                        className="relative focus:outline-none"
                    >
                        <FaBell className="text-xl hover:text-gray-400" />
                        {/* Huy hiệu thông báo */}
                        {notifications.length > 0 && (
                            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                                {notifications.length}
                            </span>
                        )}
                    </button>

                    {/* Popover thông báo */}
                    {isNotificationPopoverOpen && (
                        <div
                            ref={notificationPopoverRef}
                            className="absolute right-0 mt-2 w-72 bg-white text-black rounded shadow-lg z-50"
                        >
                            <div className="p-3 border-b">
                                <p className="font-semibold">Thông báo</p>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                                {notifications.map((notification) => (
                                    <div key={notification.id} className="p-3 border-b hover:bg-gray-100">
                                        <p className="text-sm">{notification.message}</p>
                                    </div>
                                ))}
                            </div>
                            {notifications.length === 0 && (
                                <div className="p-3">
                                    <p className="text-sm text-gray-500">Không có thông báo mới.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Avatar người dùng */}
                <div className="relative">
                    <button
                        ref={avatarRef}
                        onClick={() => setIsAvatarPopoverOpen(!isAvatarPopoverOpen)}
                        className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center focus:outline-none hover:bg-blue-600"
                    >
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" className="w-full h-full rounded-full" />
                        ) : (
                            <span className="text-white font-bold text-sm">{avatarLetter}</span>
                        )}
                    </button>

                    {/* Popover avatar */}
                    {isAvatarPopoverOpen && (
                        <div
                            ref={avatarPopoverRef}
                            className="absolute right-0 mt-2 w-64 bg-white text-black rounded shadow-lg z-50"
                        >
                            <div className="p-4 border-b flex items-center">
                                {/* Avatar lớn hơn */}
                                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt="Avatar" className="w-full h-full rounded-full" />
                                    ) : (
                                        <span className="text-white font-bold text-xl">{avatarLetter}</span>
                                    )}
                                </div>
                                <div>
                                    <p className="font-semibold">{name}</p>
                                    <p className="text-sm text-gray-500">{email}</p>
                                </div>
                            </div>
                            <div className="p-4 border-b">
                                <p className="text-sm">Gói đăng ký:</p>
                                <p className="text-sm font-semibold text-blue-500">{subscriptionPlan}</p>
                            </div>
                            <div className="p-1">
                                <button
                                    onClick={() => {
                                        /* Xử lý nâng cấp */
                                    }}
                                    className="flex items-center w-full px-3 py-2 text-sm hover:bg-gray-100 rounded"
                                >
                                    <FaArrowUp className="mr-2" />
                                    <span>Nâng cấp</span>
                                </button>
                                <button
                                    onClick={() => {
                                        /* Xử lý đăng xuất */
                                    }}
                                    className="flex items-center w-full px-3 py-2 text-sm text-red-500 hover:bg-gray-100 rounded"
                                >
                                    <FaSignOutAlt className="mr-2" />
                                    <span>Đăng xuất</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
