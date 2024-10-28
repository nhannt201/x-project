import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import debounce from 'lodash/debounce';
import { FaTimes } from 'react-icons/fa';
import { checkCustomPathAction, savePageConfigAction } from '@/app/actions/pageActions';
import {  LayoutSetting, Settings, PageSEOConfig } from '@/types/settings';
import { isValidCustomPath } from '@/utils/layoutUtils';

interface PageSettingsDialogProps {
    open: boolean;
    onClose: () => void;
    currentSettings: Settings;
}

const PageSettingsDialog: React.FC<PageSettingsDialogProps> = ({
    open,
    onClose,
    currentSettings
}) => {

    const router = useRouter();
    const { projectId, pageId } = useParams<{ projectId: string; pageId: string }>();

    const [layoutSettings, setLayoutSettings] = useState<LayoutSetting>({
        layoutHeight: currentSettings.layoutHeight,
        layoutColor: currentSettings.layoutColor,
    });

    const [pageSEOConfig, setPageSEOConfig] = useState<PageSEOConfig>({
        title: currentSettings.title,
        description: currentSettings.description,
        path: currentSettings.path
    });

    const [activeTab, setActiveTab] = useState<'Layout' | 'Page'>('Page');

    const [customPathValid, setCustomPathValid] = useState<boolean>(true);
    const [customPathError, setCustomPathError] = useState<string>('');
    const [isCheckingPath, setIsCheckingPath] = useState<boolean>(false);

    const [isSaving, setIsSaving] = useState<boolean>(false);

    useEffect(() => {
        if (open) {
            setLayoutSettings({
                layoutHeight: currentSettings.layoutHeight,
                layoutColor: currentSettings.layoutColor,
            });
            setActiveTab('Page');

            // Reset các trạng thái liên quan đến đường dẫn tùy chỉnh
            setCustomPathValid(true);
            setCustomPathError('');
            setIsCheckingPath(false);
            setIsSaving(false);
        }
    }, [open, currentSettings]);

    // Sử dụng useCallback và debounce từ lodash
    const validateCustomPath = useCallback(
        debounce(async (path: string) => {
            if (!isValidCustomPath(path)) {
                setCustomPathValid(false);
                setCustomPathError('Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Chỉ sử dụng chữ cái, số, dấu gạch ngang (-), dấu gạch dưới (_), dấu chấm (.), và dấu gạch chéo (/).');
                setIsCheckingPath(false);
                return;
            }

            setIsCheckingPath(true);
            try {
                const response = await checkCustomPathAction(projectId, path);
                if (response.exists && currentSettings.path !== response.customPath) {
                    setCustomPathValid(false);
                    setCustomPathError('Đường dẫn đã tồn tại, vui lòng nhập một đường dẫn khác.');
                } else {
                    setCustomPathValid(true);
                    setCustomPathError('');
                }
            } catch {
                setCustomPathValid(false);
                setCustomPathError('Lỗi kiểm tra đường dẫn. Vui lòng thử lại sau.');
            } finally {
                setIsCheckingPath(false);
            }
        }, 500),
        [projectId, currentSettings.path]
    );

    // Gọi hàm validateCustomPath khi pageSEOConfig.path thay đổi
    useEffect(() => {
        if (!open) return () => {
            validateCustomPath.cancel();
        };

        validateCustomPath(pageSEOConfig.path.trim());
        // Hủy debounce khi component unmount
        return () => {
            validateCustomPath.cancel();
        };
    }, [pageSEOConfig.path, validateCustomPath, open]);

    const handleSave = async () => {
        if (isCheckingPath) {
            alert('Vui lòng đợi kết quả kiểm tra đường dẫn.');
            return;
        }

        if (!customPathValid) {
            alert('Vui lòng nhập một đường dẫn hợp lệ.');
            return;
        }

        setIsSaving(true);

        try {
            await savePageConfigAction(pageId, {
                title: pageSEOConfig.title,
                description: pageSEOConfig.description,
                path: pageSEOConfig.path,
                config: {
                    layoutSettings,
                },
            });
            router.refresh();
            onClose();
        } catch {
            alert('Lưu không thành công, vui lòng thử lại sau.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        onClose();
    };

    return (
        <>
            {open && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-3xl p-6 relative flex flex-col h-[80vh]">
                        <button
                            onClick={handleCancel}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                            aria-label="Đóng"
                        >
                            <FaTimes className="h-5 w-5" />
                        </button>

                        <h2 className="text-2xl font-semibold mb-4">Cài Đặt Trang</h2>

                        <div className="border-b border-gray-200 mb-4">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setActiveTab('Page')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Page'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Trang
                                </button>
                                <button
                                    onClick={() => setActiveTab('Layout')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Layout'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Bố Cục
                                </button>
                            </nav>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-6">
                            {activeTab === 'Layout' && (
                                <>
                                    <div>
                                        <label htmlFor="layoutHeight" className="block text-gray-700">
                                            Chiều Cao Bố Cục (px):
                                        </label>
                                        <input
                                            type="number"
                                            id="layoutHeight"
                                            value={layoutSettings.layoutHeight}
                                            onChange={(e) => {
                                                let value = parseInt(e.target.value, 10);
                                                if (!isNaN(value)) {
                                                    if (value > 5000) {
                                                        value = 5000;
                                                    }

                                                    if (value < 0) {
                                                        value = 0;
                                                    }

                                                    setLayoutSettings((prev) => ({
                                                        ...prev,
                                                        layoutHeight: value,
                                                    }));
                                                }
                                            }}
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            min="0"
                                            max="5000"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="layoutColor" className="block text-gray-700">
                                            Màu Bố Cục:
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
                                    <div>
                                        <label htmlFor="pageTitle" className="block text-gray-700">
                                            Tiêu Đề Trang:
                                        </label>
                                        <input
                                            type="text"
                                            id="pageTitle"
                                            value={pageSEOConfig.title}
                                            onChange={(e) =>
                                                setPageSEOConfig((prev) => ({
                                                    ...prev,
                                                    title: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            placeholder="Tiêu Đề Trang"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="pageDescription" className="block text-gray-700">
                                            Mô Tả Trang:
                                        </label>
                                        <textarea
                                            id="pageDescription"
                                            value={pageSEOConfig.description}
                                            onChange={(e) =>
                                                setPageSEOConfig((prev) => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                            rows={3}
                                            placeholder="Mô Tả Trang"
                                        ></textarea>
                                    </div>

                                    <div>
                                        <label htmlFor="customPath" className="block text-gray-700">
                                            Đường Dẫn Tùy Chỉnh:
                                        </label>
                                        <div className="flex items-center">
                                            <input
                                                type="text"
                                                id="customPath"
                                                value={pageSEOConfig.path}
                                                onChange={(e) =>
                                                    setPageSEOConfig((prev) => ({
                                                        ...prev,
                                                        path: e.target.value,
                                                    }))
                                                }
                                                className={`mt-1 w-full px-3 py-2 border ${customPathValid ? 'border-gray-300' : 'border-red-500'
                                                    } rounded-md focus:outline-none focus:ring focus:ring-blue-200`}
                                                placeholder="Nhập đường dẫn tùy chỉnh, ví dụ: about-us hoặc products/item-1"
                                            />
                                        </div>

                                        {isCheckingPath && (
                                            <p className="text-sm text-gray-500 mt-1">Đang kiểm tra đường dẫn...</p>
                                        )}
                                        {!isCheckingPath && customPathError && (
                                            <p className="text-sm text-red-500 mt-1">{customPathError}</p>
                                        )}
                                        {!isCheckingPath && customPathValid && pageSEOConfig.path && (
                                            <p className="text-sm text-gray-500 mt-1">Đường dẫn sẽ có dạng: <strong>/{pageSEOConfig.path}</strong></p>
                                        )}
                                    </div>

                                </>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end space-x-2">
                            <button
                                onClick={handleCancel}
                                disabled={isSaving}
                                className={`px-4 py-2 rounded transition-colors duration-200 ${isSaving ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-300 text-gray-700 hover:bg-gray-400'}`}
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className={`px-4 py-2 rounded transition-colors duration-200 ${isSaving ? 'bg-blue-300 text-white cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                            >
                                {isSaving ? 'Đang lưu...' : 'Lưu'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PageSettingsDialog;
