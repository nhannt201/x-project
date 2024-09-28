// src/components/SettingsDialog.tsx
import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

interface Settings {
    autoWidth: boolean;
    pageWidth: number;
    pageHeight: number;
    pageColor: string;
}

interface SettingsDialogProps {
    open: boolean;
    onClose: () => void;
    currentSettings: Settings;
    onSave: (settings: Settings) => void;
    onReset: () => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({
    open,
    onClose,
    currentSettings,
    onSave,
    onReset,
}) => {
    const [autoWidth, setAutoWidth] = useState<boolean>(currentSettings.autoWidth);
    const [pageWidth, setPageWidth] = useState<number>(currentSettings.pageWidth);
    const [pageHeight, setPageHeight] = useState<number>(currentSettings.pageHeight);
    const [pageColor, setPageColor] = useState<string>(currentSettings.pageColor);

    // Reset local state when dialog is opened
    useEffect(() => {
        if (open) {
            setAutoWidth(currentSettings.autoWidth);
            setPageWidth(currentSettings.pageWidth);
            setPageHeight(currentSettings.pageHeight);
            setPageColor(currentSettings.pageColor);
        }
    }, [open, currentSettings]);

    const handleSave = () => {
        onSave({
            autoWidth,
            pageWidth,
            pageHeight,
            pageColor,
        });
        onClose();
    };

    const handleCancel = () => {
        onClose();
    };

    const handleReset = () => {
        onReset();
        onClose();
    };

    // Ngăn sự kiện click bên trong dialog không đóng popup
    const handleDialogClick = (e: React.MouseEvent) => {
        e.stopPropagation();
    };

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
                    onClick={handleCancel} // Đóng khi click bên ngoài dialog
                >
                    <div
                        className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6 relative"
                        onClick={handleDialogClick}
                    >
                        {/* Nút đóng (X) */}
                        <button
                            onClick={handleCancel}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                            aria-label="Close"
                        >
                            <FaTimes className="h-5 w-5" />
                        </button>

                        <h2 className="text-xl font-semibold mb-4">Settings</h2>
                        <div className="space-y-4">
                            {/* Nhóm Auto Width và ghi chú */}
                            <div className="space-y-2">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="autoWidth"
                                        checked={autoWidth}
                                        onChange={(e) => setAutoWidth(e.target.checked)}
                                        className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="autoWidth" className="text-gray-700">
                                        Auto Width
                                    </label>
                                </div>
                                <p className="text-sm text-gray-500 pl-6">
                                    {autoWidth
                                        ? 'Khi Auto Width được bật, trang sẽ tự động scale theo kích thước màn hình trong tất cả các chế độ: Preview, Public, và Edit.'
                                        : 'Khi Auto Width được tắt, trang sẽ sử dụng kích thước được chỉ định trong tất cả các chế độ: Preview, Public, và Edit.'}
                                </p>
                            </div>

                            {/* Nếu Auto Width tắt, hiển thị các trường nhập liệu cho kích thước */}
                            {!autoWidth && (
                                <>
                                    <div>
                                        <label htmlFor="pageWidth" className="block text-gray-700">
                                            Page Width (px):
                                        </label>
                                        <input
                                            type="number"
                                            id="pageWidth"
                                            value={pageWidth}
                                            onChange={(e) => {
                                                const value = parseInt(e.target.value, 10);
                                                if (!isNaN(value) && value > 0) {
                                                    setPageWidth(value);
                                                }
                                            }}
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            min="100"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="pageHeight" className="block text-gray-700">
                                            Page Height (px):
                                        </label>
                                        <input
                                            type="number"
                                            id="pageHeight"
                                            value={pageHeight}
                                            onChange={(e) => {
                                                const value = parseInt(e.target.value, 10);
                                                if (!isNaN(value) && value > 0) {
                                                    setPageHeight(value);
                                                }
                                            }}
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            min="100"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Chỉnh màu sắc trang */}
                            <div>
                                <label htmlFor="pageColor" className="block text-gray-700">
                                    Page Color:
                                </label>
                                <input
                                    type="color"
                                    id="pageColor"
                                    value={pageColor}
                                    onChange={(e) => setPageColor(e.target.value)}
                                    className="mt-1 w-16 h-10 border-none p-0"
                                />
                            </div>
                        </div>

                        {/* Các nút hành động */}
                        <div className="mt-6 flex justify-end space-x-2">
                            <button
                                onClick={handleReset}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors duration-200"
                            >
                                Reset Settings
                            </button>
                            <button
                                onClick={handleCancel}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SettingsDialog;
