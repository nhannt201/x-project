'use client'

import React from 'react';
import { FaTachometerAlt, FaDatabase } from 'react-icons/fa';
import Tooltip from '@mui/material/Tooltip';

const SidebarRight: React.FC = () => {
    const bandwidthUsage = 90; // % sử dụng băng thông
    const storageUsage = 70; // % sử dụng lưu trữ

    const getUsageClass = (usage: number) => {
        const isMax = usage >= 90;
        return isMax ? 'bg-red-500 animate-pulse hover:bg-red-600' : 'bg-gray-700 hover:bg-gray-600';
    };

    return (
        <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
            <Tooltip title={`Sử dụng băng thông: ${bandwidthUsage}% / 100%`} placement="right">
                <div className={`p-1.5 rounded flex items-center justify-center ${getUsageClass(bandwidthUsage)} text-white`}>
                    <FaTachometerAlt className="w-4 h-4" />
                </div>
            </Tooltip>
            <Tooltip title={`Sử dụng lưu trữ: ${storageUsage}% / 100%`} placement="right">
                <div className={`p-1.5 rounded flex items-center justify-center ${getUsageClass(storageUsage)} text-white`}>
                    <FaDatabase className="w-4 h-4" />
                </div>
            </Tooltip>
        </div>
    );
};

export default SidebarRight;
