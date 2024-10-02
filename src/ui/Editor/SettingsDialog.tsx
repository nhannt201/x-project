// src/components/SettingsDialog.tsx
import { AlignmentOptions, LayoutSetting, PageSetting, Settings } from '@/app/types/settings';
import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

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
    // Gộp các state Layout vào một đối tượng
    const [layoutSettings, setLayoutSettings] = useState<LayoutSetting>({
        autoWidth: currentSettings.autoWidth,
        layoutWidth: currentSettings.layoutWidth,
        layoutHeight: currentSettings.layoutHeight,
        layoutColor: currentSettings.layoutColor,
    });

    // Gộp các state Page vào một đối tượng
    const [pageSettings, setPageSettings] = useState<PageSetting>({
        pageCustomUrl: currentSettings.pageCustomUrl,
        pageAlignment: currentSettings.pageAlignment,
        pageTitle: currentSettings.pageTitle,
        pageDescription: currentSettings.pageDescription,
        pageBackgroundColor: currentSettings.pageBackgroundColor,
    });

    // Active Tab State
    const [activeTab, setActiveTab] = useState<'Layout' | 'Page'>('Layout');

    // Reset local state khi dialog được mở
    useEffect(() => {
        if (open) {
            setLayoutSettings({
                autoWidth: currentSettings.autoWidth,
                layoutWidth: currentSettings.layoutWidth,
                layoutHeight: currentSettings.layoutHeight,
                layoutColor: currentSettings.layoutColor,
            });
            setPageSettings({
                pageCustomUrl: currentSettings.pageCustomUrl,
                pageAlignment: currentSettings.pageAlignment,
                pageTitle: currentSettings.pageTitle,
                pageDescription: currentSettings.pageDescription,
                pageBackgroundColor: currentSettings.pageBackgroundColor,
            });
            setActiveTab('Layout'); // Reset về tab Layout khi mở dialog
        }
    }, [open, currentSettings]);

    // Alignment Options
    const alignmentOptions: { label: string; value: AlignmentOptions }[] = [
        { label: 'Top Left', value: 'top-left' },
        { label: 'Top Center', value: 'top-center' },
        { label: 'Top Right', value: 'top-right' },
        { label: 'Center', value: 'center' },
    ];

    // Subdomain hoặc '/' validation function
    const isValidSubdomainOrHome = (input: string) => {
        if (input === '/') return true;
        const regex = /^(?!-)(?!.*--)[A-Za-z0-9-]{1,63}(?<!-)$/;
        return regex.test(input);
    };
    const handleSave = () => {
        if (!isValidSubdomainOrHome(pageSettings.pageCustomUrl)) {
            alert('Vui lòng nhập một subdomain hợp lệ hoặc "/" cho trang chủ. Chỉ sử dụng chữ cái, số và dấu gạch ngang, không bắt đầu hoặc kết thúc bằng dấu gạch ngang.');
            return;
        }
        onSave({
            ...layoutSettings,
            ...pageSettings,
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
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-2xl p-6 relative">
                        {/* Close Button */}
                        <button
                            onClick={handleCancel}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                            aria-label="Close"
                        >
                            <FaTimes className="h-5 w-5" />
                        </button>

                        <h2 className="text-2xl font-semibold mb-4">Settings</h2>

                        {/* Tabs Navigation */}
                        <div className="border-b border-gray-200 mb-4">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setActiveTab('Layout')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Layout'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Layout
                                </button>
                                <button
                                    onClick={() => setActiveTab('Page')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Page'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Page
                                </button>
                            </nav>
                        </div>

                        {/* Tab Content */}
                        <div className="space-y-6">
                            {activeTab === 'Layout' && (
                                <>
                                    {/* Auto Width */}
                                    <div className="space-y-2">
                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id="autoWidth"
                                                checked={layoutSettings.autoWidth}
                                                onChange={(e) =>
                                                    setLayoutSettings((prev) => ({
                                                        ...prev,
                                                        autoWidth: e.target.checked,
                                                    }))
                                                }
                                                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor="autoWidth" className="text-gray-700">
                                                Auto Width
                                            </label>
                                        </div>
                                        <p className="text-sm text-gray-500 pl-6">
                                            {layoutSettings.autoWidth
                                                ? 'Khi Auto Width được bật, trang sẽ tự động điều chỉnh kích thước theo màn hình theo thiết bị trong chế độ Xem trước và Xuất bản.'
                                                : 'Khi Auto Width được tắt, trang sẽ sử dụng kích thước đã chỉ định trong tất cả các chế độ.'}
                                        </p>
                                    </div>

                                    {/* Layout Width */}
                                    {!layoutSettings.autoWidth && (
                                        <div>
                                            <label htmlFor="layoutWidth" className="block text-gray-700">
                                                Layout Width (px):
                                            </label>
                                            <input
                                                type="number"
                                                id="layoutWidth"
                                                value={layoutSettings.layoutWidth}
                                                onChange={(e) => {
                                                    const value = parseInt(e.target.value, 10);
                                                    if (!isNaN(value) && value > 0) {
                                                        setLayoutSettings((prev) => ({
                                                            ...prev,
                                                            layoutWidth: value,
                                                        }));
                                                    }
                                                }}
                                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                                min="100"
                                            />
                                        </div>
                                    )}

                                    {/* Layout Height */}
                                    <div>
                                        <label htmlFor="layoutHeight" className="block text-gray-700">
                                            Layout Height (px):
                                        </label>
                                        <input
                                            type="number"
                                            id="layoutHeight"
                                            value={layoutSettings.layoutHeight}
                                            onChange={(e) => {
                                                const value = parseInt(e.target.value, 10);
                                                if (!isNaN(value) && value > 0) {
                                                    setLayoutSettings((prev) => ({
                                                        ...prev,
                                                        layoutHeight: value,
                                                    }));
                                                }
                                            }}
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            min="100"
                                        />
                                    </div>

                                    {/* Layout Color */}
                                    <div>
                                        <label htmlFor="layoutColor" className="block text-gray-700">
                                            Layout Color:
                                        </label>
                                        <input
                                            type="color"
                                            id="layoutColor"
                                            value={layoutSettings.layoutColor}
                                            onChange={(e) =>
                                                setLayoutSettings((prev) => ({
                                                    ...prev,
                                                    layoutColor: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-16 h-10 border-none p-0"
                                        />
                                    </div>
                                </>
                            )}

                            {activeTab === 'Page' && (
                                <>
                                    {/* Custom Subdomain hoặc '/' */}
                                    <div>
                                        <label htmlFor="pageCustomUrl" className="block text-gray-700">
                                            Page Custom URL:
                                        </label>
                                        <input
                                            type="text"
                                            id="pageCustomUrl"
                                            value={pageSettings.pageCustomUrl}
                                            onChange={(e) =>
                                                setPageSettings((prev) => ({
                                                    ...prev,
                                                    pageCustomUrl: e.target.value.trim(),
                                                }))
                                            }
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            placeholder="/ hoặc subdomain"
                                            required
                                        />
                                        <p className="text-sm text-gray-500 mt-1">
                                            Nhập &quot;/&quot; để đại diện cho trang chủ hoặc nhập một subdomain hợp lệ. Subdomain chỉ chứa chữ cái, số và dấu gạch ngang. Không bắt đầu hoặc kết thúc bằng dấu gạch ngang.
                                        </p>
                                    </div>

                                    {/* Page Alignment */}
                                    <div>
                                        <label htmlFor="pageAlignment" className="block text-gray-700 mb-2">
                                            Page Alignment:
                                        </label>
                                        <select
                                            disabled={layoutSettings.autoWidth}
                                            id="pageAlignment"
                                            value={pageSettings.pageAlignment}
                                            onChange={(e) =>
                                                setPageSettings((prev) => ({
                                                    ...prev,
                                                    pageAlignment: e.target.value as AlignmentOptions,
                                                }))
                                            }
                                            className="mt-1 block w-full bg-white border border-gray-300 text-gray-700 py-2 px-3 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            {alignmentOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <p className="text-sm text-gray-500 pl-0">
                                            {layoutSettings.autoWidth && 'Tùy chỉnh alignment không khả dụng khi bật chế độ Auto Width'}
                                        </p>
                                    </div>

                                    {/* Page Title */}
                                    <div>
                                        <label htmlFor="pageTitle" className="block text-gray-700">
                                            Page Title:
                                        </label>
                                        <input
                                            type="text"
                                            id="pageTitle"
                                            value={pageSettings.pageTitle}
                                            onChange={(e) =>
                                                setPageSettings((prev) => ({
                                                    ...prev,
                                                    pageTitle: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            placeholder="Page Title"
                                        />
                                    </div>

                                    {/* Page Description */}
                                    <div>
                                        <label htmlFor="pageDescription" className="block text-gray-700">
                                            Page Description:
                                        </label>
                                        <textarea
                                            id="pageDescription"
                                            value={pageSettings.pageDescription}
                                            onChange={(e) =>
                                                setPageSettings((prev) => ({
                                                    ...prev,
                                                    pageDescription: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            rows={3}
                                            placeholder="Page Description"
                                        ></textarea>
                                    </div>

                                    {/* Page Background Color */}
                                    <div>
                                        <label htmlFor="pageBackgroundColor" className="block text-gray-700">
                                            Page Background Color:
                                        </label>
                                        <input
                                            type="color"
                                            id="pageBackgroundColor"
                                            value={pageSettings.pageBackgroundColor}
                                            onChange={(e) =>
                                                setPageSettings((prev) => ({
                                                    ...prev,
                                                    pageBackgroundColor: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-16 h-10 border-none p-0"
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Action Buttons */}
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
                    </div></div>
            )}
        </>
    );
};

export default SettingsDialog;
