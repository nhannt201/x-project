// src/components/LayoutToolbar.tsx
import React, { useEffect } from 'react';
import { FaCog, FaExpand, FaRedo, FaSearchPlus, FaSearchMinus } from 'react-icons/fa';
import Tooltip from '@mui/material/Tooltip';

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
    // Thêm phím tắt cho các thao tác zoom và điều khiển khác
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey) {
                switch (event.key) {
                    case '+':
                    case '=':
                        onZoomIn();
                        event.preventDefault();
                        break;
                    case '-':
                        onZoomOut();
                        event.preventDefault();
                        break;
                    case '0':
                        onReset();
                        event.preventDefault();
                        break;
                    case 'f':
                        onFit();
                        event.preventDefault();
                        break;

                    default:
                        break;
                }
            }
        };

        const handleWheel = (event: WheelEvent) => {
            if (event.ctrlKey || event.metaKey) {
                if (event.deltaY < 0) {
                    onZoomIn();
                } else if (event.deltaY > 0) {
                    onZoomOut();
                }
                event.preventDefault();
            }
        };

        window.addEventListener('keydown', handleKeyDown, { passive: false });
        window.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('wheel', handleWheel);
        };
    }, [onZoomIn, onZoomOut, onReset, onFit, onOpenSettings]);

    return (
        <div className="fixed right-0 flex flex-col items-center bg-gray-800 p-2 w-12 h-screen shadow-lg z-10">
            {/* Toolbar Buttons Section */}
            <div className="flex flex-col space-y-3 items-center">
                <span className="text-white text-center text-xs">
                    {Math.round(zoomLevel * 100)}%
                </span>
                <Tooltip title="Thu nhỏ (Ctrl/Cmd + - hoặc cuộn xuống)" placement="left">
                    <button
                        onClick={onZoomOut}
                        className="p-1.5  bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                        aria-label="Thu nhỏ"
                    >
                        <FaSearchMinus size={16} />
                    </button>
                </Tooltip>
                <Tooltip title="Phóng to (Ctrl/Cmd + + hoặc cuộn lên)" placement="left">
                    <button
                        onClick={onZoomIn}
                        className="p-1.5  bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                        aria-label="Phóng to"
                    >
                        <FaSearchPlus size={16} />
                    </button>
                </Tooltip>
                <Tooltip title="Vừa trang (Ctrl/Cmd + F)" placement="left">
                    <button
                        onClick={onFit}
                        className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                        aria-label="Vừa trang"
                    >
                        <FaExpand size={16} />
                    </button>
                </Tooltip>
                <Tooltip title="Đặt lại (Ctrl/Cmd + 0)" placement="left">
                    <button
                        onClick={onReset}
                        className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                        aria-label="Đặt lại"
                    >
                        <FaRedo size={16} />
                    </button>
                </Tooltip>
                <Tooltip title="Cài đặt trang" placement="left">
                    <button
                        onClick={onOpenSettings}
                        className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                        aria-label="Settings"
                    >
                        <FaCog size={16} />
                    </button>
                </Tooltip>
            </div>
        </div>
    );
};

export default LayoutToolbar;