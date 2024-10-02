import { useState } from 'react';
import { FaEllipsisV, FaEdit, FaTrash } from 'react-icons/fa';
import ConfirmDeleteModal from './ConfirmDeleteModal';

interface ActionMenuProps {
    itemId: number;
    itemType: 'component' | 'template';
    itemName: string;
    onEdit?: (id: number, type: string) => void;
    onDelete?: (id: number, type: string) => void;
}

export default function ActionMenu({
    itemId,
    itemType,
    itemName,
    onEdit,
    onDelete,
}: ActionMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

    const handleEdit = () => {
        if (onEdit) {
            onEdit(itemId, itemType);
        }
        setIsOpen(false);
    };

    const handleDelete = () => {
        setIsConfirmDeleteOpen(true);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                className="p-2 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onClick={() => setIsOpen(!isOpen)}
            >
                <FaEllipsisV />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-50">
                    <button
                        className="flex items-center w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                        onClick={handleEdit}
                    >
                        <FaEdit className="mr-2" />
                        Chỉnh sửa
                    </button>
                    <button
                        className="flex items-center w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
                        onClick={handleDelete}
                    >
                        <FaTrash className="mr-2" />
                        Xóa
                    </button>
                </div>
            )}

            {/* Modal xác nhận xóa */}
            <ConfirmDeleteModal
                isOpen={isConfirmDeleteOpen}
                onClose={() => setIsConfirmDeleteOpen(false)}
                onConfirm={() => {
                    if (onDelete) {
                        onDelete(itemId, itemType);
                    }
                }}
                itemName={itemName}
            />
        </div>
    );
}
