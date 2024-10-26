// ProfileSkeleton.tsx
'use client';

import React from 'react';

const ProfileSkeleton: React.FC = () => {
    return (
        <div className="flex items-center space-x-3">
            {/* Nút cài đặt */}
            <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>

            {/* Nút thông báo */}
            <div className="relative">
                <div className="w-6 h-6 bg-gray-700 rounded animate-pulse"></div>
            </div>

            {/* Avatar người dùng */}
            <div className="relative">
                <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse"></div>
            </div>
        </div>
    );
};

export default ProfileSkeleton;
