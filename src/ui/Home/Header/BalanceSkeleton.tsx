// BalanceSkeleton.tsx
'use client';

import React from 'react';

const BalanceSkeleton: React.FC = () => {
    return (
        <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-gray-700 rounded animate-pulse"></div>
            <div className="w-12 h-4 bg-gray-700 rounded animate-pulse"></div>
            <div className="w-20 h-4 bg-gray-700 rounded animate-pulse"></div>
            <div className="w-24 h-8 bg-gray-700 rounded animate-pulse"></div>
        </div>
    );
};

export default BalanceSkeleton;
