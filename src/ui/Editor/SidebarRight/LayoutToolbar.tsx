// src/components/LayoutToolbar.tsx
import React from 'react';
import { FaCog } from 'react-icons/fa';

interface LayoutToolbarProps {
    zoomLevel: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onReset: () => void;
    onFit: () => void;
    onOpenSettings: () => void;
}

const LayoutToolbar: React.FC<LayoutToolbarProps> = ({
    zoomLevel,
    onZoomIn,
    onZoomOut,
    onFit,
    onReset,
    onOpenSettings,
}) => {
    return (
        <div className="flex items-center bg-gray-800 p-2 w-full h-12">
            {/* Toolbar Buttons Section */}
            <div className="flex space-x-2 items-center ml-auto">
                <button
                    onClick={onZoomOut}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200"
                    aria-label="Thu nhỏ"
                >
                    -
                </button>
                <button
                    onClick={onZoomIn}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200"
                    aria-label="Phóng to"
                >
                    +
                </button>
                <button
                    onClick={onFit}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200"
                    aria-label="Vừa trang"
                >
                    Fit
                </button>
                <button
                    onClick={onReset}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200"
                    aria-label="Đặt lại"
                >
                    Reset
                </button>
                <span className="ml-2 text-white w-16 text-center inline-block">
                    {Math.round(zoomLevel * 100)}%
                </span>
                {/* Nút Settings */}
                <button
                    onClick={onOpenSettings}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                    aria-label="Settings"
                    title="Settings"
                >
                    <FaCog className="h-5 w-5 mr-1" />
                    Page Settings
                </button>
            </div>
        </div>
    );
};

export default LayoutToolbar;
