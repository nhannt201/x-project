// src/components/FixedIconSidebar.tsx
import React from 'react';
import { FiList } from 'react-icons/fi';
import { LuComponent } from "react-icons/lu";

interface FixedIconSidebarProps {
    onToggleTab: (tab: 'pageList' | 'components') => void;
    activeTab: 'pageList' | 'components' | null;
}

const FixedIconSidebar: React.FC<FixedIconSidebarProps> = ({
    onToggleTab,
    activeTab,
}) => {
    return (
        <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-4">
            <button
                onClick={() => onToggleTab('pageList')}
                className={`p-2 rounded ${activeTab === 'pageList'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    }`}
                aria-label={activeTab === 'pageList' ? 'Thu nhỏ Page List' : 'Mở rộng Page List'}
                title={activeTab === 'pageList' ? 'Thu nhỏ Page List' : 'Mở rộng Page List'}
            >
                <FiList size={24} />
            </button>
            <button
                onClick={() => onToggleTab('components')}
                className={`p-2 rounded ${activeTab === 'components'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    }`}
                aria-label={activeTab === 'components' ? 'Thu nhỏ Components' : 'Mở rộng Components'}
                title={activeTab === 'components' ? 'Thu nhỏ Components' : 'Mở rộng Components'}
            >
                <LuComponent size={24} />
            </button>
            {/* Thêm các icon khác nếu cần */}
        </div>
    );
};

export default FixedIconSidebar;
