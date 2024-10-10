import React from 'react';

interface ProjectsPageSkeletonProps {
    viewMode?: 'grid' | 'list';
}

export default function ProjectsPageSkeleton({ viewMode = 'grid' }: ProjectsPageSkeletonProps) {
    return (
        <div className="p-4">
            {/* Thanh công cụ trên */}
            <div className="flex justify-between items-center mb-4">
                <div className="h-8 bg-gray-200 rounded w-32 animate-pulse"></div>
                <div className="flex items-center space-x-2">
                    {/* Sắp xếp */}
                    <div className="h-10 w-36 bg-gray-200 rounded-md animate-pulse"></div>
                    {/* Tìm kiếm */}
                    <div className="h-10 w-64 bg-gray-200 rounded-md animate-pulse"></div>
                    {/* Nút tạo Project mới */}
                    <div className="h-10 w-36 bg-gray-200 rounded-md animate-pulse"></div>
                    {/* Chuyển đổi chế độ xem */}
                    <div className="h-10 w-10 bg-gray-200 rounded-md animate-pulse"></div>
                    <div className="h-10 w-10 bg-gray-200 rounded-md animate-pulse"></div>
                </div>
            </div>

            {/* Danh sách Projects */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {Array(8).fill(0).map((_, index) => (
                        <div
                            key={index}
                            className="bg-white rounded-md overflow-hidden shadow-md relative hover:shadow-lg transition-shadow duration-300"
                        >
                            <div className="w-full h-32 bg-gray-200 animate-pulse"></div>
                            <div className="p-4">
                                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 mb-1 animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div>
                    {Array(8).fill(0).map((_, index) => (
                        <div
                            key={index}
                            className="flex items-center bg-white rounded-md shadow-md mb-4 hover:shadow-lg transition-shadow duration-300"
                        >
                            <div className="p-4 flex-1">
                                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 mb-1 animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                            </div>
                            <div className="h-10 w-10 bg-gray-200 rounded-md mr-4 animate-pulse"></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
