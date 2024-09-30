// src/components/SettingsDialog.tsx
import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

interface Settings {
    autoWidth: boolean;
    layoutWidth: number;
    layoutHeight: number;
    layoutColor: string;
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
    const [layoutWidth, setLayoutWidth] = useState<number>(currentSettings.layoutWidth);
    const [layoutHeight, setLayoutHeight] = useState<number>(currentSettings.layoutHeight);
    const [layoutColor, setLayoutColor] = useState<string>(currentSettings.layoutColor);

    // Reset local state when dialog is opened
    useEffect(() => {
        if (open) {
            setAutoWidth(currentSettings.autoWidth);
            setLayoutWidth(currentSettings.layoutWidth);
            setLayoutHeight(currentSettings.layoutHeight);
            setLayoutColor(currentSettings.layoutColor);
        }
    }, [open, currentSettings]);

    const handleSave = () => {
        onSave({
            autoWidth,
            layoutWidth,
            layoutHeight,
            layoutColor,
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

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50" >
                    <div
                        className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6 relative"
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


                            {!autoWidth && (<div>
                                <label htmlFor="layoutWidth" className="block text-gray-700">
                                    Layout Width (px):
                                </label>
                                <input
                                    type="number"
                                    id="layoutWidth"
                                    value={layoutWidth}
                                    onChange={(e) => {
                                        const value = parseInt(e.target.value, 10);
                                        if (!isNaN(value) && value > 0) {
                                            setLayoutWidth(value);
                                        }
                                    }}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                    min="100"
                                />
                            </div>
                            )}
                            <div>
                                <label htmlFor="layoutHeight" className="block text-gray-700">
                                    Layout Height (px):
                                </label>
                                <input
                                    type="number"
                                    id="layoutHeight"
                                    value={layoutHeight}
                                    onChange={(e) => {
                                        const value = parseInt(e.target.value, 10);
                                        if (!isNaN(value) && value > 0) {
                                            setLayoutHeight(value);
                                        }
                                    }}
                                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                    min="100"
                                />
                            </div>



                            {/* Chỉnh màu sắc trang */}
                            <div>
                                <label htmlFor="layoutColor" className="block text-gray-700">
                                    Layout Color:
                                </label>
                                <input
                                    type="color"
                                    id="layoutColor"
                                    value={layoutColor}
                                    onChange={(e) => setLayoutColor(e.target.value)}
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
