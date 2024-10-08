// src/components/FixedIconSidebar.tsx
import React from 'react';
import { FiList } from 'react-icons/fi';
import { LuComponent } from "react-icons/lu";
import Tooltip from '@mui/material/Tooltip';

interface FixedIconSidebarProps {
    onToggleTab: (tab: 'pageList' | 'components') => void;
    activeTab: 'pageList' | 'components' | null;
}

const FixedIconSidebar: React.FC<FixedIconSidebarProps> = ({
    onToggleTab,
    activeTab,
}) => {
    return (
        <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
            {/* Page List Button */}
            <Tooltip title="Page List" placement="right">
                <button
                    onClick={() => onToggleTab('pageList')}
                    className={`p-1.5 rounded ${activeTab === 'pageList'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                        }`}
                    aria-label="Page List"
                >
                    <FiList size={20} />
                </button>
            </Tooltip>

            {/* Components Button */}
            <Tooltip title="Components" placement="right">
                <button
                    onClick={() => onToggleTab('components')}
                    className={`p-1.5 rounded ${activeTab === 'components'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                        }`}
                    aria-label="Components"
                >
                    <LuComponent size={20} />
                </button>
            </Tooltip>

            {/* Thêm các icon khác nếu cần */}
        </div>
    );
};

export default FixedIconSidebar;
