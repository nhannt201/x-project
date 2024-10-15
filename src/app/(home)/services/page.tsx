'use client';

import { FC, useState } from 'react';
import { FaCheck, FaTimes } from 'react-icons/fa';

interface ServicePackage {
    name: string;
    priceMonthly: number | string;
    priceYearly: number | string;
    features: {
        [key: string]: boolean | string | number;
    };
    comingSoon?: boolean;
}

const servicePackages: ServicePackage[] = [
    {
        name: 'Miễn phí',
        priceMonthly: 0,
        priceYearly: 0,
        features: {
            uyuSubdomain: true,
            basicTemplates: true,
            dailyBackup: true,
            uyuDesignFeatures: true,
            storage: '1 GB',
            bandwidth: '50 GB',
            componentLimit: '10 thành phần mỗi trang',
            maxProjects: 1,
            historyFeatures: 'Không có',
            maxCustomTemplates: 0,
            customDomain: false,
            emailSupport: false,
            allTemplates: false,
            teamworkFeatures: false,
            poweredBy: true,
        },
    },
    {
        name: 'Tiết kiệm',
        priceMonthly: 100000,
        priceYearly: 1200000,
        features: {
            uyuSubdomain: true,
            basicTemplates: true,
            dailyBackup: true,
            uyuDesignFeatures: true,
            storage: '10 GB',
            bandwidth: '1 TB',
            componentLimit: '50 thành phần mỗi trang',
            maxProjects: 1,
            historyFeatures: '5 lần',
            maxCustomTemplates: 5,
            customDomain: true,
            emailSupport: true,
            allTemplates: false,
            teamworkFeatures: false,
            poweredBy: false,
        },
    },
    {
        name: 'Cơ bản',
        priceMonthly: 200000,
        priceYearly: 2400000,
        features: {
            uyuSubdomain: true,
            basicTemplates: true,
            dailyBackup: true,
            uyuDesignFeatures: true,
            storage: '20 GB',
            bandwidth: '2 TB',
            componentLimit: '100 thành phần mỗi trang',
            maxProjects: 3,
            historyFeatures: '10 lần',
            maxCustomTemplates: 10,
            customDomain: true,
            emailSupport: true,
            allTemplates: true,
            teamworkFeatures: false,
            poweredBy: false,
        },
    },
    {
        name: 'Nâng cao',
        priceMonthly: 500000,
        priceYearly: 6000000,
        features: {
            uyuSubdomain: true,
            basicTemplates: true,
            dailyBackup: true,
            uyuDesignFeatures: true,
            storage: '40 GB',
            bandwidth: '4 TB',
            componentLimit: '200 thành phần mỗi trang',
            maxProjects: 10,
            historyFeatures: '20 lần',
            maxCustomTemplates: 25,
            customDomain: true,
            emailSupport: true,
            allTemplates: true,
            teamworkFeatures: true,
            poweredBy: false,
        },
        comingSoon: true,
    },
];

const featuresList = [
    { name: 'Tên miền phụ .uyu.vn', key: 'uyuSubdomain' },
    { name: 'Mẫu cơ bản', key: 'basicTemplates' },
    { name: 'Sao lưu hàng ngày', key: 'dailyBackup' },
    { name: 'Thiết kế web uyu', key: 'uyuDesignFeatures' },
    { name: 'Hỗ trợ email', key: 'emailSupport' },
    { name: 'Tên miền riêng', key: 'customDomain' },
    { name: 'Dự án', key: 'maxProjects' },
    { name: 'Lưu trữ', key: 'storage' },
    { name: 'Băng thông', key: 'bandwidth' },
    { name: 'Giới hạn thành phần mỗi trang', key: 'componentLimit' },
    { name: 'Lịch sử chỉnh sửa', key: 'historyFeatures' },
    { name: 'Mẫu tùy chỉnh', key: 'maxCustomTemplates' },
    { name: 'Tất cả mẫu', key: 'allTemplates' },
    { name: 'Cộng tác', key: 'teamworkFeatures' },
    { name: 'Powered by / Quảng cáo', key: 'poweredBy' },
];

const ServicesPage: FC = () => {
    const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
    const [accountBalance, setAccountBalance] = useState(1000000); // Ví dụ số dư tài khoản
    const [selectedMonths, setSelectedMonths] = useState(1);
    const currentPackage = 'Tiết kiệm'; // Ví dụ gói hiện tại

    const handleUpgradeClick = (pkg: ServicePackage) => {
        setSelectedPackage(pkg);
    };

    const calculateTotal = () => {
        const price =
            typeof selectedPackage?.priceMonthly === 'number' ? selectedPackage?.priceMonthly : 0;
        return price * selectedMonths;
    };

    const calculateVAT = () => {
        const vatRate = 0.1;
        const total = calculateTotal();
        return total * vatRate;
    };

    const calculateTotalWithVAT = () => {
        return calculateTotal() + calculateVAT();
    };

    return (
        <div className="container mx-auto py-12">
            {selectedPackage ? (
                // Giao diện thanh toán
                <div className="bg-white p-6 rounded shadow-lg">
                    <h2 className="font-bold text-2xl mb-4">Nâng cấp gói: {selectedPackage.name}</h2>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Chọn số tháng đăng ký
                        </label>
                        <select
                            className="w-full p-2 border rounded mb-4"
                            onChange={(e) => setSelectedMonths(Number(e.target.value))}
                            value={selectedMonths}
                        >
                            <option value="1">1 tháng</option>
                            <option value="3">3 tháng</option>
                            <option value="6">6 tháng</option>
                            <option value="12">1 năm (12 tháng)</option>
                            <option value="24">2 năm (24 tháng)</option>
                            <option value="36">3 năm (36 tháng)</option>
                        </select>
                    </div>
                    <div className="mb-4">
                        <p className="text-right text-lg">
                            Số dư trong tài khoản: {accountBalance.toLocaleString()} VND
                        </p>
                        <p className="text-right text-lg">
                            Tổng tiền (chưa bao gồm VAT): {calculateTotal().toLocaleString()} VND
                        </p>
                        <p className="text-right text-lg">
                            Thuế VAT (10%): {calculateVAT().toLocaleString()} VND
                        </p>
                        <p className="text-right text-lg font-bold">
                            Tổng số tiền thanh toán: {calculateTotalWithVAT().toLocaleString()} VND
                        </p>
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button
                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
                            onClick={() => {
                                const total = calculateTotalWithVAT();
                                if (accountBalance >= total) {
                                    setAccountBalance(accountBalance - total);
                                    alert('Thanh toán thành công!');
                                    setSelectedPackage(null);
                                } else {
                                    alert('Số dư trong tài khoản không đủ, vui lòng nạp thêm.');
                                }
                            }}
                        >
                            Thanh toán
                        </button>
                        <button
                            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
                            onClick={() => setSelectedPackage(null)}
                        >
                            Quay lại
                        </button>
                        <button
                            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
                            onClick={() => setAccountBalance(accountBalance + 1000000)}
                        >
                            Nạp thêm số dư
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <h1 className="text-3xl font-bold text-center mb-8">Các Gói Dịch Vụ</h1>
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse border-2">
                            <thead>
                                <tr>
                                    <th className="px-4 py-2 border-2">Đặc điểm</th>
                                    {servicePackages.map((pkg) => (
                                        <th key={pkg.name} className="px-4 py-2 border-2 text-center">
                                            <div className="text-xl font-semibold">{pkg.name}</div>
                                            <div className="text-sm" suppressHydrationWarning >
                                                {typeof pkg.priceMonthly === 'number'
                                                    ? `${pkg.priceMonthly.toLocaleString()} VND / tháng`
                                                    : pkg.priceMonthly}
                                            </div>
                                            <div className="text-sm" suppressHydrationWarning >
                                                {typeof pkg.priceYearly === 'number'
                                                    ? `${pkg.priceYearly.toLocaleString()} VND / năm`
                                                    : pkg.priceYearly}
                                            </div>
                                            <div className="text-xs text-gray-500">Giá đã bao gồm VAT</div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {featuresList.map((feature) => (
                                    <tr key={feature.key}>
                                        <td className="px-4 py-2 border-2">{feature.name}</td>
                                        {servicePackages.map((pkg) => {
                                            const value = pkg.features[feature.key];
                                            let displayValue;
                                            if (typeof value === 'boolean') {
                                                displayValue = value ? (
                                                    <FaCheck className="text-green-500 inline-block align-middle" />
                                                ) : (
                                                    <FaTimes className="text-red-500 inline-block align-middle" />
                                                );
                                            } else {
                                                displayValue = value;
                                            }
                                            return (
                                                <td key={pkg.name} className="px-4 py-2 border-2 text-center">
                                                    {displayValue}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                                <tr>
                                    <td className="px-4 py-2 border-2"></td>
                                    {servicePackages.map((pkg) => (
                                        <td key={pkg.name} className="px-4 py-2 border-2 text-center">
                                            <button
                                                className={`w-full py-2 px-4 rounded text-white ${pkg.name === currentPackage || pkg.comingSoon
                                                    ? 'bg-gray-400 cursor-not-allowed'
                                                    : 'bg-blue-500 hover:bg-blue-600'
                                                    }`}
                                                disabled={pkg.name === currentPackage || pkg.comingSoon}
                                                onClick={() => handleUpgradeClick(pkg)}
                                            >
                                                {pkg.name === currentPackage
                                                    ? 'Gói hiện tại'
                                                    : pkg.comingSoon
                                                        ? 'Sắp ra mắt'
                                                        : 'Nâng cấp ngay'}
                                            </button>
                                        </td>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
};

export default ServicesPage;
