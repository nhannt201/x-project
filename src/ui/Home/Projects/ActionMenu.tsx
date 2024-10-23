'use client';

import { FaEllipsisV } from 'react-icons/fa';

interface ActionMenuProps {
    onOpen: () => void;
    onClose: () => void;
    onDelete: () => void;
    onDuplicate?: () => void;
    isOpen: boolean;
}

export default function ActionMenu({
    onOpen,
    onClose,
    onDelete,
    onDuplicate,
    isOpen,
}: ActionMenuProps) {
    return (
        <div className="relative">
            <button
                className="p-2 text-gray-600 hover:text-gray-800"
                onClick={() => (isOpen ? onClose() : onOpen())}
            >
                <FaEllipsisV />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white border rounded-md shadow-lg z-10">
                    {onDuplicate && <button
                        onClick={onDuplicate}
                        className="w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    >
                        Nhân bản
                    </button>}
                    <button
                        onClick={onDelete}
                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                    >
                        Xóa
                    </button>
                </div>
            )}
        </div>
    );
}