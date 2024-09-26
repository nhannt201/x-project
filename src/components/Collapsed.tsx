// src/components/Collapsed.tsx
import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

interface CollapsedProps {
    isCollapsed: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}

const Collapsed: React.FC<CollapsedProps> = ({ isCollapsed, onToggle, children }) => {
    return (
        <div
            className={`flex flex-col transition-width duration-300 overflow-hidden  ${isCollapsed ? 'w-0' : 'w-64 md:w-80 lg:w-96'} border-r border-gray-500`}
        >
            {/* Header chứa nút collapse */}
            <div className="flex items-center justify-end p-2 bg-gray-700 h-12">
                <button
                    onClick={onToggle}
                    className="flex items-center justify-center h-8 px-3 bg-gray-600 text-gray-200 rounded-full hover:bg-gray-500 focus:outline-none transition duration-300"
                    aria-label={isCollapsed ? 'Mở rộng sidebar' : 'Thu nhỏ sidebar'}
                >
                    {isCollapsed ? (
                        <>
                            <FiChevronRight className="text-lg" />
                            <span className="ml-2 text-sm">Mở</span>
                        </>
                    ) : (
                        <>
                            <FiChevronLeft className="text-lg" />
                            <span className="ml-2 text-sm">Đóng</span>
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
