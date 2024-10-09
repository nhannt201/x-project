'use client';

import { FC, useState } from 'react';
import { Box, Container, Grid, Card, CardContent, Typography } from '@mui/material';
import { FaCheck } from 'react-icons/fa';
import { useRouter } from 'next/navigation';

interface ServicePackage {
    name: string;
    priceMonthly: number | string;
    priceYearly: number | string;
    storage: string;
    bandwidth: string;
    customDomain: boolean;
    maxProjects?: number;
    maxCustomTemplates?: number;
    additionalFeatures: string[];
    historyFeatures?: string;
    teamworkFeatures?: string;
    comingSoon?: boolean;
}

const servicePackages: ServicePackage[] = [
    {
        name: 'Miễn phí',
        priceMonthly: 0,
        priceYearly: 0,
        storage: '50MB',
        bandwidth: '1GB',
        customDomain: false,
        maxProjects: 1,
        additionalFeatures: ['Tên miền phụ từ 5canh.com', 'Mẫu cơ bản'],
    },
    {
        name: 'Tiết kiệm',
        priceMonthly: 50000,
        priceYearly: 500000,
        storage: '2GB',
        bandwidth: '20GB',
        customDomain: true,
        maxProjects: 1,
        maxCustomTemplates: 2,
        additionalFeatures: ['Tên miền phụ từ 5canh.com', 'Mẫu cơ bản', 'Hỗ trợ qua email', 'Sao lưu hàng ngày'],
    },
    {
        name: 'Cơ bản',
        priceMonthly: 120000,
        priceYearly: 1200000,
        storage: '5GB',
        bandwidth: '50GB',
        customDomain: true,
        maxProjects: 3,
        maxCustomTemplates: 5,
        additionalFeatures: ['Tên miền tùy chỉnh', 'Truy cập tất cả mẫu', 'Hỗ trợ qua email', 'Sao lưu hàng ngày'],
    },
    {
        name: 'Nâng cao',
        priceMonthly: 350000,
        priceYearly: 3500000,
        storage: '40GB',
        bandwidth: '400GB',
        customDomain: true,
        maxProjects: 10,
        maxCustomTemplates: 10,
        additionalFeatures: ['Hỗ trợ ưu tiên qua email', 'Tính năng SEO nâng cao', 'Tích hợp phân tích', 'Sao lưu hàng ngày'],
        historyFeatures: 'Lịch sử chỉnh sửa 20 lần, có thể hoàn tác (undo/redo)',
        teamworkFeatures: 'Cho phép mời người khác cùng cộng tác',
        comingSoon: true,
    },
    {
        name: 'Chuyên nghiệp',
        priceMonthly: 500000,
        priceYearly: 5000000,
        storage: '45GB',
        bandwidth: '500GB',
        customDomain: true,
        maxProjects: 20,
        maxCustomTemplates: 15,
        additionalFeatures: ['Tùy chỉnh mẫu và thành phần', 'Hỗ trợ ưu tiên qua email', 'Tính năng SEO nâng cao', 'Tích hợp phân tích', 'Truy cập mẫu cao cấp', 'Sao lưu hàng ngày'],
        historyFeatures: 'Lịch sử chỉnh sửa 50 lần, có thể hoàn tác (undo/redo)',
        teamworkFeatures: 'Cho phép mời người khác cùng cộng tác',
        comingSoon: true,
    },
    {
        name: 'Doanh nghiệp',
        priceMonthly: 'Liên hệ',
        priceYearly: 'Liên hệ',
        storage: '45GB',
        bandwidth: '1TB',
        customDomain: true,
        maxProjects: 50,
        maxCustomTemplates: 30,
        additionalFeatures: ['Hỗ trợ 24/7', 'Tùy chỉnh không giới hạn', 'Tích hợp phân tích chi tiết', 'Tính năng SEO chuyên sâu', 'Truy cập tất cả các mẫu và thành phần', 'Sao lưu hàng ngày'],
        historyFeatures: 'Lịch sử chỉnh sửa không giới hạn, có thể hoàn tác (undo/redo)',
        teamworkFeatures: 'Cho phép mời người khác cùng cộng tác',
        comingSoon: true,
    },
];

const ServicesPage: FC = () => {
    const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
    const [accountBalance, setAccountBalance] = useState(1000000); // Example balance
    const [selectedMonths, setSelectedMonths] = useState(1);
    const currentPackage = 'Tiết kiệm'; // Example for current package
    const router = useRouter();

    const handleUpgradeClick = (pkg: ServicePackage) => {
        setSelectedPackage(pkg);
    };

    const calculateVAT = () => {
        const vatRate = 0.1;
        const price = typeof selectedPackage?.priceMonthly === 'number' ? selectedPackage?.priceMonthly : 0;
        return price * selectedMonths * vatRate;
    };

    const calculateTotal = () => {
        const price = typeof selectedPackage?.priceMonthly === 'number' ? selectedPackage?.priceMonthly : 0;
        return price * selectedMonths + calculateVAT();
    };

    return (
        <Container maxWidth="lg" className="py-12">
            {selectedPackage ? (
                <Box className="bg-white p-6 rounded shadow-lg">
                    <Typography className="font-bold text-2xl mb-4">
                        Nâng cấp gói: {selectedPackage.name}
                    </Typography>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Chọn số tháng đăng ký</label>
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
                        <Typography className="text-right text-lg">Số dư trong tài khoản: {accountBalance.toLocaleString()} VND</Typography>
                        <Typography className="text-right text-lg">Thuế VAT (10%): {calculateVAT().toLocaleString()} VND</Typography>
                        <Typography className="text-right text-lg font-bold">Tổng số tiền thanh toán: {calculateTotal().toLocaleString()} VND</Typography>
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded" onClick={() => {
                            const total = calculateTotal();
                            if (accountBalance >= total) {
                                setAccountBalance(accountBalance - total);
                                setSelectedPackage(null);
                            } else {
                                alert('Số dư trong tài khoản không đủ, vui lòng nạp thêm.');
                            }
                        }}>
                            Thanh toán
                        </button>
                        <button className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded" onClick={() => setSelectedPackage(null)}>
                            Quay lại
                        </button>
                        <button className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded" onClick={() => setAccountBalance(accountBalance + 1000000)}>
                            Nạp thêm số dư
                        </button>
                    </div>
                </Box>
            ) : (
                <>
                    <Typography variant="h3" component="h1" className="text-center font-bold mb-8">
                        Các Gói Dịch Vụ
                    </Typography>
                    <Grid container spacing={4}>
                        {servicePackages.map((pkg) => (
                            <Grid item xs={12} md={4} key={pkg.name}>
                                <Card className={`shadow-lg hover:shadow-xl transition ${pkg.name === currentPackage ? 'border-2 border-blue-500' : pkg.comingSoon ? 'bg-gray-200 opacity-75' : ''}`}>
                                    <CardContent>
                                        <Typography variant="h5" component="h2" className={`font-bold mb-4 ${pkg.comingSoon ? 'text-gray-600' : ''}`}> {pkg.name}</Typography>
                                        <Typography variant="h4" className={`font-bold mb-2 ${pkg.comingSoon ? 'text-gray-600' : 'text-blue-600'}`}> {pkg.priceMonthly.toLocaleString()} VND / tháng</Typography>
                                        <Typography variant="subtitle1" className={`mb-4 ${pkg.comingSoon ? 'text-gray-600' : ''}`}> {pkg.priceYearly.toLocaleString()} VND / năm</Typography>
                                        <ul className="list-none mb-4">
                                            <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> Dung lượng lưu trữ: {pkg.storage}
                                            </li>
                                            <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> Băng thông: {pkg.bandwidth}
                                            </li>
                                            <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> Tên miền tùy chỉnh: {pkg.customDomain ? 'Có' : 'Không'}
                                            </li>
                                            {pkg.maxProjects && (
                                                <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                    <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> Số dự án
                                                </li>
                                            )}
                                            {pkg.maxCustomTemplates && (
                                                <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                    <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> Được dùng các tính năng của studio: {pkg.maxCustomTemplates}
                                                </li>
                                            )}
                                            {pkg.historyFeatures && (
                                                <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                    <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> {pkg.historyFeatures}
                                                </li>
                                            )}
                                            {pkg.teamworkFeatures && (
                                                <li className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                    <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> {pkg.teamworkFeatures}
                                                </li>
                                            )}
                                            {pkg.additionalFeatures.map((feature, index) => (
                                                <li key={index} className={`flex items-center mb-2 ${pkg.comingSoon ? 'text-gray-600' : ''}`}>
                                                    <FaCheck className={`mr-2 ${pkg.comingSoon ? 'text-gray-400' : 'text-green-500'}`} /> {feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <button
                                            className={`w-full py-2 px-4 rounded text-white ${pkg.name === currentPackage ? 'bg-gray-400 cursor-not-allowed' : pkg.comingSoon ? 'bg-gray-500 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'}`}
                                            disabled={pkg.name === currentPackage || pkg.comingSoon}
                                            onClick={() => handleUpgradeClick(pkg)}
                                        >
                                            {pkg.name === currentPackage ? 'Gói hiện tại' : (pkg.comingSoon ? 'Sắp ra mắt' : 'Nâng cấp ngay')}
                                        </button>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}
        </Container>
    );
};

export default ServicesPage;