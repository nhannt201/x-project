// src/app/payment-history/loading.tsx
'use client';

const HistorySkeleton = () => {
    return (
        <div className="min-h-screen bg-gray-100 p-8 animate-pulse">
            {/* Header and Export Buttons */}
            <div className="flex items-center justify-between mb-4">
                <div className="h-8 bg-gray-300 rounded w-1/3"></div>
                <div className="flex space-x-4">
                    <div className="flex items-center space-x-2">
                        <div className="h-6 w-6 bg-gray-300 rounded"></div>
                        <div className="h-6 bg-gray-300 rounded w-20"></div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="h-6 w-6 bg-gray-300 rounded"></div>
                        <div className="h-6 bg-gray-300 rounded w-20"></div>
                    </div>
                </div>
            </div>

            {/* Table Skeleton */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-4 bg-gray-300 rounded w-24"></div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-4 bg-gray-300 rounded w-32"></div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-4 bg-gray-300 rounded w-20"></div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-4 bg-gray-300 rounded w-24"></div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                <div className="h-4 bg-gray-300 rounded w-24"></div>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white">
                        {Array.from({ length: 10 }).map((_, index) => (
                            <tr key={index} className="border-b">
                                <td className="px-6 py-4">
                                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination Controls Skeleton */}
                <div className="flex justify-between items-center p-4 bg-gray-200">
                    <div className="h-6 bg-gray-300 rounded w-20"></div>
                    <div className="h-6 bg-gray-300 rounded w-24"></div>
                    <div className="h-6 bg-gray-300 rounded w-20"></div>
                </div>
            </div>
        </div>
    );
};

export default HistorySkeleton;
