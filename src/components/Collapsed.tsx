// src/components/Collapsed.tsx
import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

interface CollapsedProps {
    isCollapsed: boolean;
    onToggle: () => void;
    children: React.ReactNode;
    title: string
}

const Collapsed: React.FC<CollapsedProps> = ({ title, isCollapsed, onToggle, children }) => {
    return (
        <div
            className={`flex flex-col transition-width duration-300 overflow-hidden  ${isCollapsed ? 'w-0' : 'w-64 border-r border-gray-500'} `}
        >
            {/* Header chứa nút collapse */}
            <div className="flex items-center justify-between p-2 bg-gray-800 h-12">

                {/* Tiêu đề phía trái */}
                <span className={`text-white text-lg font-semibold transition-opacity duration-500 ${!isCollapsed ? 'opacity-100' : 'opacity-0'
                    }`}>
                    {!isCollapsed && title}
                </span>

                <button
                    onClick={onToggle}
                    className="flex items-center justify-center h-8 px-3 bg-gray-600 text-gray-200 rounded hover:bg-gray-500 focus:outline-none transition duration-300"
                    aria-label={isCollapsed ? 'Mở rộng sidebar' : 'Thu nhỏ sidebar'}
                >
                    {isCollapsed ? (
                        <>
                            <FiChevronRight className="text-lg" />
                            {/* <span className="ml-2 text-sm">Mở</span> */}
                        </>
                    ) : (
                        <>
                            <FiChevronLeft className="text-lg" />
                            {/* <span className="ml-2 text-sm">Đóng</span> */}
                        </>
                    )}
                </button>
            </div>

            {/* Nội dung sidebar */}
            <div className="flex-1 p-4">
                {children}
            </div>
        </div>
    );
};

export default Collapsed;
