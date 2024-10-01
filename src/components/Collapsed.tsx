// src/components/Collapsed.tsx
import React from 'react';
import { FiChevronLeft } from 'react-icons/fi';

interface CollapsedProps {
    onToggle: () => void;
    children: React.ReactNode;
    title: string;
}

const Collapsed: React.FC<CollapsedProps> = ({ title, onToggle, children }) => {
    return (
        <div
            className={`flex flex-col overflow-hidden w-64 border-r border-gray-500`}
        >
            {/* Header chứa nút collapse */}
            <div className="flex items-center justify-between p-2 bg-gray-800 h-12">
                {/* Tiêu đề phía trái */}
                <span className={`text-white text-lg font-semibold block`}>
                    {title}
                </span>

                <button
                    onClick={onToggle}
                    className="flex items-center justify-center h-8 px-3 bg-gray-600 text-gray-200 rounded hover:bg-gray-500 focus:outline-none"
                    aria-label={'Thu nhỏ sidebar'}
                >
                    <FiChevronLeft className="text-lg" />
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
