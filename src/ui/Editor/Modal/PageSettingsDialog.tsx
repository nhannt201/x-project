import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import debounce from 'lodash/debounce';
import { FaTimes } from 'react-icons/fa';
import { checkCustomPathAction, savePageConfigAction } from '@/app/actions/pageActions';
import { AlignmentOptions, LayoutSetting, PageSetting, Settings, PageSEOConfig } from '@/types/settings';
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
        autoWidth: currentSettings.autoWidth,
        layoutWidth: currentSettings.layoutWidth,
        layoutHeight: currentSettings.layoutHeight,
        layoutColor: currentSettings.layoutColor,
    });

    const [pageSettings, setPageSettings] = useState<PageSetting>({
        pageAlignment: currentSettings.pageAlignment,
        pageBackgroundColor: currentSettings.pageBackgroundColor,
    });

    const [pageSEOConfig, setPageSEOConfig] = useState<PageSEOConfig>({
        title: currentSettings.title,
        description: currentSettings.description,
        path: currentSettings.path
    });

    const [activeTab, setActiveTab] = useState<'Layout' | 'Page'>('Page');

    // Các trạng thái liên quan đến đường dẫn tùy chỉnh
    const [customPathValid, setCustomPathValid] = useState<boolean>(true);
    const [customPathError, setCustomPathError] = useState<string>('');
    const [isCheckingPath, setIsCheckingPath] = useState<boolean>(false);

    const [isSaving, setIsSaving] = useState<boolean>(false);

    useEffect(() => {
        if (open) {
            setLayoutSettings({
                autoWidth: currentSettings.autoWidth,
                layoutWidth: currentSettings.layoutWidth,
                layoutHeight: currentSettings.layoutHeight,
                layoutColor: currentSettings.layoutColor,
            });
            setPageSettings({
                pageAlignment: currentSettings.pageAlignment,
                pageBackgroundColor: currentSettings.pageBackgroundColor,
            });
            setActiveTab('Page');

            // Reset các trạng thái liên quan đến đường dẫn tùy chỉnh
            setCustomPathValid(true);
            setCustomPathError('');
            setIsCheckingPath(false);
            setIsSaving(false);
        }
    }, [open, currentSettings]);

    const alignmentOptions: { label: string; value: AlignmentOptions }[] = [
        { label: 'Trên Trái', value: 'top-left' },
        { label: 'Trên Trung', value: 'top-center' },
        { label: 'Trên Phải', value: 'top-right' },
        { label: 'Giữa', value: 'center' },
    ];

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
                    pageSettings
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
                                                Chiều Rộng Tự Động
                                            </label>
                                        </div>
                                        <p className="text-sm text-gray-500 pl-6">
                                            {layoutSettings.autoWidth
                                                ? 'Khi Chiều Rộng Tự Động được bật, trang sẽ tự động điều chỉnh kích thước theo màn hình thiết bị trong chế độ Xem trước và Xuất bản.'
                                                : 'Khi Chiều Rộng Tự Động được tắt, trang sẽ sử dụng kích thước đã chỉ định trong tất cả các chế độ.'}
                                        </p>
                                    </div>

                                    {!layoutSettings.autoWidth && (
                                        <div>
                                            <label htmlFor="layoutWidth" className="block text-gray-700">
                                                Chiều Rộng Bố Cục (px):
                                            </label>
                                            <input
                                                type="number"
                                                id="layoutWidth"
                                                value={layoutSettings.layoutWidth}
                                                onChange={(e) => {
                                                    let value = parseInt(e.target.value, 10);
                                                    if (!isNaN(value)) {
                                                        if (value > 2000) {
                                                            value = 2000;
                                                        }

                                                        if (value < 0) {
                                                            value = 0;
                                                        }

                                                        setLayoutSettings((prev) => ({
                                                            ...prev,
                                                            layoutWidth: value,
                                                        }));
                                                    }
                                                }}
                                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                                min="0"
                                                max="2000"
                                            />
                                        </div>
                                    )}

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

                                    <div>
                                        <label htmlFor="pageAlignment" className="block text-gray-700 mb-2">
                                            Căn Lề Trang:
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
                                            {layoutSettings.autoWidth && 'Tùy chỉnh căn lề không khả dụng khi bật chế độ Chiều Rộng Tự Động'}
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="pageBackgroundColor" className="block text-gray-700">
                                            Màu Nền Trang:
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
