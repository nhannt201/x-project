// src/app/dashboard/page.tsx

"use client";

import React, { useState, useEffect } from 'react';
import { FaServer, FaMoneyBillWave, FaShoppingCart, FaRegArrowAltCircleUp, FaProjectDiagram, FaCheck, FaTimes } from 'react-icons/fa';
import { MdStorage } from 'react-icons/md';
import Link from 'next/link';

interface Resource {
    used: number;
    total: number;
}

interface Project {
    id: number;
    name: string;
    date: string;
}

interface History {
    id: number;
    description: string;
    date: string;
    amount: number;
}

function Dashboard() {
    // State for loading simulation
    const [loading, setLoading] = useState(true);

    // Sample data
    const bandwidth: Resource = {
        used: 95, // GB
        total: 100, // GB
    };

    const storage: Resource = {
        used: 450, // GB
        total: 500, // GB
    };

    const recentProjects: Project[] = [
        { id: 1, name: 'Project Alpha', date: '2024-04-10' },
        { id: 2, name: 'Project Beta', date: '2024-04-08' },
        { id: 3, name: 'Project Gamma', date: '2024-04-05' },
    ];

    const topUpHistory: History[] = [
        { id: 1, description: 'Nạp tiền qua PayPal', date: '2024-04-13', amount: 2300000 },
        { id: 2, description: 'Nạp tiền qua thẻ tín dụng', date: '2024-04-10', amount: 1150000 },
    ];

    const purchaseHistory: History[] = [
        { id: 1, description: 'Mua Template One', date: '2024-04-12', amount: 580000 },
        { id: 2, description: 'Mua Component A', date: '2024-04-11', amount: 350000 },
    ];

    const currentPlan = "Gói Tiêu Chuẩn";

    // Simulate data fetching
    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1000); // 1-second delay
        return () => clearTimeout(timer);
    }, []);

    // Function to calculate usage percentage
    const calculatePercentage = (used: number, total: number): number => {
        return Math.min((used / total) * 100, 100);
    };

    // Check for empty data
    const isEmpty = (data: any[]) => data.length === 0;

    const planFeatures = [
        { feature: 'Dung lượng lưu trữ 500GB', available: true },
        { feature: 'Băng thông 100GB', available: true },
        { feature: 'Hỗ trợ 24/7', available: false },
        { feature: 'Miễn phí tính năng cao cấp', available: false },
    ];

    return (
        <div className="flex flex-col p-4 bg-gray-100 mb-6">
            {/* Dashboard Header */}
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Trang tổng quan</h2>
            </div>

            {/* Subscription Info, Plan Features, and Recent Projects */}
            <div className="flex flex-wrap -mx-3">
                <div className="w-full lg:w-1/3 px-3 mb-6">
                    <div className="bg-white rounded-lg shadow p-5 h-full">
                        <div className="flex items-center mb-5">
                            <FaRegArrowAltCircleUp className="text-gray-800 text-3xl mr-3" />
                            <h3 className="text-md font-semibold text-gray-800">Gói Đăng Ký Hiện Tại & Tính Năng</h3>
                        </div>
                        <p className="text-gray-700 mb-2"><span className='px-2 py-1 bg-blue-100 text-blue-800 rounded'>{currentPlan}</span></p>
                        <ul className="space-y-2 mb-4">
                            {planFeatures.map((feature, index) => (
                                <li key={index} className="flex items-center">
                                    {feature.available ? (
                                        <FaCheck className="text-green-500 mr-2" />
                                    ) : (
                                        <FaTimes className="text-red-500 mr-2" />
                                    )}
                                    <span className="text-gray-700">{feature.feature}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex mt-4"><button className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition mr-2">Nâng cấp</button><button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition">Xem chi tiết</button>
                        </div>
                    </div>
                </div>

                {/* Recent Projects */}
                <div className="w-full lg:w-2/3 px-3 mb-6">
                    <div className="bg-white p-6 rounded-lg shadow overflow-hidden h-full">
                        <div className="flex items-center mb-5">
                            <FaProjectDiagram className="text-gray-800 text-3xl mr-3" />
                            <h3 className="text-md font-semibold text-gray-800">Dự Án Truy Cập Gần Đây</h3>
                        </div>
                        {loading ? (
                            <div className="animate-pulse space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="h-4 bg-gray-300 rounded w-full"></div>
                                ))}
                            </div>
                        ) : isEmpty(recentProjects) ? (
                            <p className="text-gray-600 text-center">Không có dự án nào gần đây.</p>
                        ) : (
                            <table className="min-w-full bg-white">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 border-b text-left text-sm font-medium text-gray-500">Tên Dự Án</th>
                                        <th className="px-4 py-2 border-b text-left text-sm font-medium text-gray-500">Ngày Tạo</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentProjects.map((project) => (
                                        <tr key={project.id} className="hover:bg-gray-100">
                                            <td className="px-4 py-2 border-b text-gray-800">
                                                <Link href={`/projects/${project.id}`} className="hover:underline">
                                                    {project.name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-2 border-b text-gray-600">{project.date}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-wrap -mx-3">
                {/* Resource Usage */}
                <div className="w-full lg:w-1/2 px-3 mb-6">
                    {/* Bandwidth */}
                    <div className="bg-white rounded-lg shadow p-5">
                        <div className="flex items-center mb-5">
                            <FaServer className="text-gray-800 text-3xl mr-3" />
                            <h3 className="text-md font-semibold text-gray-800">Băng Thông</h3>
                        </div>
                        {loading ? (
                            <div className="animate-pulse">
                                <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                                <div className="h-4 bg-gray-300 rounded w-full"></div>
                            </div>
                        ) : (
                            <>
                                <p className="mb-4 text-gray-600">
                                    {bandwidth.used} / {bandwidth.total} GB đã dùng
                                </p>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${calculatePercentage(bandwidth.used, bandwidth.total) > 90
                                            ? 'bg-red-500 animate-pulse'
                                            : 'bg-blue-500'
                                            }`}
                                        style={{
                                            width: `${calculatePercentage(
                                                bandwidth.used,
                                                bandwidth.total
                                            )}%`,
                                        }}
                                    ></div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Storage */}
                <div className="w-full lg:w-1/2 px-3 mb-6">
                    <div className="bg-white rounded-lg shadow p-5">
                        <div className="flex items-center mb-5">
                            <MdStorage className="text-gray-800 text-3xl mr-3" />
                            <h3 className="text-md font-semibold text-gray-800">Lưu Trữ</h3>
                        </div>
                        {loading ? (
                            <div className="animate-pulse">
                                <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                                <div className="h-4 bg-gray-300 rounded w-full"></div>
                            </div>
                        ) : (
                            <>
                                <p className="mb-4 text-gray-600">
                                    {storage.used} / {storage.total} GB đã dùng
                                </p>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${calculatePercentage(storage.used, storage.total) > 90
                                            ? 'bg-red-500 animate-pulse'
                                            : 'bg-green-500'
                                            }`}
                                        style={{
                                            width: `${calculatePercentage(storage.used, storage.total)}%`,
                                        }}
                                    ></div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Top-up History */}
                <div className="w-full lg:w-1/2 px-3 mb-6">
                    <div className="bg-white rounded-lg shadow p-5">
                        <div className="flex items-center mb-5">
                            <FaMoneyBillWave className="text-gray-800 text-3xl mr-3" />
                            <h2 className="text-md font-semibold text-gray-900">Lịch Sử Nạp Tiền</h2>
                        </div>
                        {loading ? (
                            <div className="animate-pulse space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="h-4 bg-gray-300 rounded w-full"></div>
                                ))}
                            </div>
                        ) : isEmpty(topUpHistory) ? (
                            <p className="text-gray-600 text-center">Không có lịch sử nạp tiền.</p>
                        ) : (
                            <ul>
                                {topUpHistory.map((entry) => (
                                    <li key={entry.id} className="flex justify-between py-2 border-b border-gray-200">
                                        <span className="text-gray-800">{entry.description}</span>
                                        <span className="text-gray-600">{entry.date} - {entry.amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/*  Purchase History   */}
                <div className="w-full lg:w-1/2 px-3 mb-6">
                    <div className="bg-white rounded-lg shadow p-5">
                        <div className="flex items-center mb-5">
                            <FaShoppingCart className="text-gray-800 text-3xl mr-3" />
                            <h2 className="text-md font-semibold text-gray-900">Lịch Sử Mua Hàng</h2>
                        </div>
                        {loading ? (
                            <div className="animate-pulse space-y-3">
                                {[...Array(2)].map((_, i) => (
                                    <div key={i} className="h-4 bg-gray-300 rounded w-full"></div>
                                ))}
                            </div>
                        ) : isEmpty(purchaseHistory) ? (
                            <p className="text-gray-600 text-center">Không có lịch sử mua hàng.</p>
                        ) : (
                            <ul>
                                {purchaseHistory.map((entry) => (
                                    <li key={entry.id} className="flex justify-between py-2 border-b border-gray-200">
                                        <span className="text-gray-800">{entry.description}</span>
                                        <span className="text-gray-600">{entry.date} - {entry.amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;