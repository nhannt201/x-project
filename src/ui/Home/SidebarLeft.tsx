'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaProjectDiagram, FaCog, FaFlask, FaHistory, FaBoxOpen, FaShoppingCart, FaChartLine } from 'react-icons/fa';
import { MdDashboard, MdPayments } from "react-icons/md";

import Tooltip from '@mui/material/Tooltip';

const SidebarLeft: React.FC = () => {
    const pathname = usePathname();

    const navItems = [
        { name: 'Trang tổng quan', icon: <MdDashboard />, href: '/dashboard', comingSoon: false },
        { name: 'Dự án web', icon: <FaProjectDiagram />, href: '/projects', comingSoon: false },
        { name: 'Studio', icon: <FaFlask />, href: '/studio', comingSoon: true },
        { name: 'E-commerce Solutions', icon: <FaShoppingCart />, href: '/ecommerce-solutions', comingSoon: true },
        { name: 'Nâng cấp dịch vụ', icon: <FaBoxOpen />, href: '/upgrades', comingSoon: false },
        { name: 'Phân tích', icon: <FaChartLine />, href: '/analytics', comingSoon: true },
        { name: 'Lịch sử giao dịch', icon: <FaHistory />, href: '/history', comingSoon: false },
        { name: 'Nạp tiền', icon: <MdPayments />, href: '/payment', comingSoon: false },
        { name: 'Thiết lập tài khoản', icon: <FaCog />, href: '/account', comingSoon: false },
    ];

    return (
        <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
            {navItems.map((item) => (
                <Tooltip key={item.href} title={item.comingSoon ? `${item.name} (Coming Soon)` : item.name} placement="right">
                    <div className="relative">
                        <Link
                            href={item.comingSoon ? "#" : item.href}
                            className={`p-1.5 rounded flex items-center justify-center ${pathname === item.href
                                ? 'bg-blue-500 text-white'
                                : item.comingSoon
                                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                    : 'bg-gray-700 text-white hover:bg-gray-600'
                                }`}
                            aria-label={item.name}
                            prefetch
                        >
                            {item.icon}
                        </Link>
                    </div>
                </Tooltip>
            ))}
        </div>
    );
};

export default SidebarLeft;