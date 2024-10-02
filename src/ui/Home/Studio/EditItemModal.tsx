import React, { useState } from 'react';
import { FaTimes } from 'react-icons/fa';

interface EditItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newName: string) => void;
    currentName: string;
}

const EditItemModal: React.FC<EditItemModalProps> = ({
    isOpen,
    onClose,
    onSave,
    currentName,
}) => {
    const [name, setName] = useState(currentName);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() === '') return;
        onSave(name.trim());
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Nền mờ */}
            <div
                className="absolute inset-0 bg-black opacity-50"
                onClick={onClose}
            ></div>

            {/* Nội dung modal */}
            <div className="relative w-full max-w-md p-4 mx-auto bg-white rounded-md shadow-lg z-60">
                {/* Nút đóng */}
                <button
                    className="absolute top-2 right-2 text-gray-600 hover:text-gray-800 focus:outline-none"
                    onClick={onClose}
                >
                    <FaTimes />
                </button>

                <h2 className="text-xl font-bold mb-4">Chỉnh sửa</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Tên</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="text-right">
                        <button
                            type="button"
                            className="mr-2 px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none"
                            onClick={onClose}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Lưu
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditItemModal;
