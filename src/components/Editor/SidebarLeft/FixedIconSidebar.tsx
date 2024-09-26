// src/components/FixedIconSidebar.tsx
import React from 'react';
import { FiList } from 'react-icons/fi';
import { LuComponent } from "react-icons/lu";

interface FixedIconSidebarProps {
    onTogglePageList: () => void;
    onToggleListComponent: () => void;
    isPageListCollapsed: boolean;
    isListComponentCollapsed: boolean;
}

const FixedIconSidebar: React.FC<FixedIconSidebarProps> = ({
    onTogglePageList,
    onToggleListComponent,
    isPageListCollapsed,
    isListComponentCollapsed,
}) => {
    return (
        <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-4">
            <button
                onClick={onTogglePageList}
                className="text-white p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                aria-label={isPageListCollapsed ? 'Mở rộng Page List' : 'Thu nhỏ Page List'}
                title={isPageListCollapsed ? 'Mở rộng Page List' : 'Thu nhỏ Page List'}
            >
                <FiList size={24} />
            </button>
            <button
                onClick={onToggleListComponent}
                className="text-white p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                aria-label={isListComponentCollapsed ? 'Mở rộng List Component' : 'Thu nhỏ List Component'}
                title={isListComponentCollapsed ? 'Mở rộng List Component' : 'Thu nhỏ List Component'}
            >
                <LuComponent size={24} />
            </button>
            {/* Thêm các icon khác nếu cần */}
        </div>
    );
};

export default FixedIconSidebar;
