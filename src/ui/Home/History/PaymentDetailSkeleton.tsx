'use client';

const PaymentDetailSkeleton = () => {
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white shadow-lg rounded-lg w-full max-w-4xl animate-pulse">
                {/* Header Hóa Đơn */}
                <div className="flex justify-between items-start border-b p-6">
                    <div className="flex items-start space-x-4">
                        {/* Logo Công Ty */}
                        <div className="h-16 w-16 bg-gray-300 rounded"></div>
                        <div className="text-sm space-y-2">
                            <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                            <div className="h-4 bg-gray-300 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                        </div>
                    </div>
                    <div className="text-right text-sm space-y-2">
                        <div className="h-6 bg-gray-300 rounded w-1/2"></div>
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                    </div>
                </div>

                {/* Nội Dung Hóa Đơn */}
                <div className="p-6 space-y-4">
                    {/* Thông Tin Giao Dịch */}
                    <div className="flex justify-between mb-6">
                        <div className="space-y-2">
                            <div className="h-5 bg-gray-300 rounded w-1/3"></div>
                            <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-5 bg-gray-300 rounded w-1/4"></div>
                            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                        </div>
                    </div>

                    {/* Bảng Chi Tiết Giao Dịch */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full border">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="py-2 px-4 border text-center">
                                        <div className="h-4 bg-gray-300 rounded w-6 mx-auto"></div>
                                    </th>
                                    <th className="py-2 px-4 border">
                                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                                    </th>
                                    <th className="py-2 px-4 border text-right">
                                        <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto"></div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {[1, 2, 3].map((item) => (
                                    <tr key={item}>
                                        <td className="py-2 px-4 border text-center">
                                            <div className="h-4 bg-gray-300 rounded w-4 mx-auto"></div>
                                        </td>
                                        <td className="py-2 px-4 border">
                                            <div className="h-4 bg-gray-300 rounded w-5/6"></div>
                                        </td>
                                        <td className="py-2 px-4 border text-right">
                                            <div className="h-4 bg-gray-300 rounded w-1/3 mx-auto"></div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Tổng Thanh Toán */}
                    <div className="flex justify-end mt-6 space-x-4">
                        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                        <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                    </div>

                    {/* Phần Nút Hành Động */}
                    <div className="mt-8 flex justify-end space-x-4">
                        <div className="h-10 bg-gray-300 rounded w-24"></div>
                        <div className="h-10 bg-gray-300 rounded w-24"></div>
                    </div>
                </div>

                {/* Footer Hóa Đơn */}
                <div className="border-t p-4 text-center text-gray-600 text-xs">
                    <div className="h-4 bg-gray-300 rounded w-1/4 mx-auto"></div>
                </div>
            </div>
        </div>
    );
};

export default PaymentDetailSkeleton;
