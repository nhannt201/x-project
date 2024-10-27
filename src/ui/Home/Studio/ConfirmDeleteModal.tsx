import React from 'react';

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemName: string;
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    itemName,
}) => {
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
                <h2 className="text-xl font-bold mb-4">Xác nhận xóa</h2>
                <p>Bạn có chắc chắn muốn xóa &quot;{itemName}&quot;?</p>
                <div className="mt-4 text-right">
                    <button
                        onClick={onClose}
                        className="mr-2 px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                        Xóa
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDeleteModal;
