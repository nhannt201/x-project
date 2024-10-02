'use client';

import { useState } from 'react';
import { FaEllipsisV } from 'react-icons/fa';

interface ActionMenuProps {
    projectId: number;
}

export default function ActionMenu({ projectId }: ActionMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleDelete = () => {
        if (confirm('Bạn có chắc chắn muốn xóa project này không?')) {
            // Thực hiện hành động xóa
            alert(`Project ${projectId} đã được xóa`);
        }
    };

    return (
        <div className="relative">
            <button
                className="p-2 text-gray-600 hover:text-gray-800"
                onClick={() => setIsOpen(!isOpen)}
            >
                <FaEllipsisV />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white border rounded-md shadow-lg z-10">
                    <a
                        href={`/projects/${projectId}/edit`}
                        className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                        Sửa
                    </a>
                    <button
                        onClick={handleDelete}
                        className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                        Xóa
                    </button>
                    <button
                        onClick={() => alert(`Project ${projectId} đã được nhân bản`)}
                        className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                        Nhân bản
                    </button>
                </div>
            )}
        </div>
    );
}
