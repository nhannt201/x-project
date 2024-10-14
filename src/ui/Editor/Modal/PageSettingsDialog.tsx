import { checkCustomPathAction, savePageConfigAction } from '@/app/actions/pageActions';
import { AlignmentOptions, LayoutSetting, PageSetting, Settings, Category, PageSEOConfig } from '@/types/settings';
import { isValidCustomPath } from '@/utils/layoutUtils';
import debounce from 'lodash/debounce';
import { useParams, useRouter } from 'next/navigation';
import React, { useState, useEffect, useCallback } from 'react';
import { FaTimes, FaPlus } from 'react-icons/fa';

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

    const router = useRouter()

    const { projectId, pageId } = useParams<{ projectId: string; pageId: string }>();

    const templateOptions = [
        { id: 'none', name: 'None' },
        { id: 'template1', name: 'Template 1' },
        { id: 'template2', name: 'Template 2' },
    ];

    const [layoutSettings, setLayoutSettings] = useState<LayoutSetting>({
        autoWidth: currentSettings.autoWidth,
        layoutWidth: currentSettings.layoutWidth,
        layoutHeight: currentSettings.layoutHeight,
        layoutColor: currentSettings.layoutColor,
        template: currentSettings.template || 'none',
    });

    const [pageSettings, setPageSettings] = useState<PageSetting>({
        pageAlignment: currentSettings.pageAlignment,
        pageBackgroundColor: currentSettings.pageBackgroundColor,
        category: currentSettings.category || { id: '', name: '', color: '#000000' },
    });

    const [pageSEOConfig, setPageSEOConfig] = useState<PageSEOConfig>({
        title: currentSettings.title,
        description: currentSettings.description,
        path: currentSettings.path
    });

    const [categories, setCategories] = useState<Category[]>([]);

    const [isCreatingCategory, setIsCreatingCategory] = useState<boolean>(false);
    const [newCategoryName, setNewCategoryName] = useState<string>('');
    const [newCategoryColor, setNewCategoryColor] = useState<string>('#000000');

    const [activeTab, setActiveTab] = useState<'Layout' | 'Page'>('Page');

    // Thêm các state cho việc kiểm tra đường dẫn tùy chỉnh
    const [customPathValid, setCustomPathValid] = useState<boolean>(true);
    const [customPathError, setCustomPathError] = useState<string>('');
    const [isCheckingPath, setIsCheckingPath] = useState<boolean>(false);

    const [isSaving, setIsSaving] = useState<boolean>(false);

    useEffect(() => {

        if (open) {
            setLayoutSettings(layoutSettings);
            setPageSettings(pageSettings);
            setActiveTab('Page');
            setIsCreatingCategory(false);
            setNewCategoryName('');
            setNewCategoryColor('#000000');

            // Reset validation states
            setCustomPathValid(true);
            setCustomPathError('');
            setIsCheckingPath(false);
            setIsSaving(false);
        }
    }, [open, currentSettings]);

    const alignmentOptions: { label: string; value: AlignmentOptions }[] = [
        { label: 'Top Left', value: 'top-left' },
        { label: 'Top Center', value: 'top-center' },
        { label: 'Top Right', value: 'top-right' },
        { label: 'Center', value: 'center' },
    ];

    // Sử dụng useCallback và debounce từ lodash
    const validateCustomPath = useCallback(
        debounce(async (path: string) => {
            if (!isValidCustomPath(path)) {
                setCustomPathValid(false);
                setCustomPathError('Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Chỉ sử dụng chữ cái, số, dấu gạch ngang (-), và dấu gạch dưới (_).');
                setIsCheckingPath(false);
                return;
            }

            setIsCheckingPath(true);
            try {
                const response = await checkCustomPathAction(projectId, path);
                if (response.exists && currentSettings.path !== response.customPath) {
                    setCustomPathValid(false);
                    setCustomPathError('Path đã tồn tại, vui lòng nhập một path khác.');
                } else {
                    setCustomPathValid(true);
                    setCustomPathError('');
                }
            } catch (error: any) {
                setCustomPathValid(false);
                setCustomPathError('Lỗi kiểm tra path. Vui lòng thử lại sau.');
            } finally {
                setIsCheckingPath(false);
            }
        }, 500),
        [projectId]
    );

    // Gọi hàm validateCustomPath khi pageCustomPath thay đổi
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
            alert('Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ.');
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
            router.refresh()
            onClose();
        } catch (error: any) {
            alert('Lưu không thành công, vui lòng thử lại sau.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        onClose();
    };


    const handleAddCategory = () => {
        if (newCategoryName.trim() === '') {
            alert('Vui lòng nhập tên category.');
            return;
        }
        const newCategory: Category = {
            id: Date.now().toString(),
            name: newCategoryName.trim(),
            color: newCategoryColor,
        };
        setCategories([...categories, newCategory]);
        setPageSettings((prev) => ({
            ...prev,
            category: newCategory,
        }));
        setIsCreatingCategory(false);
        setNewCategoryName('');
        setNewCategoryColor('#000000');
    };

    return (
        <>
            {open && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-3xl p-6 relative flex flex-col h-[80vh]">
                        <button
                            onClick={handleCancel}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                            aria-label="Close"
                        >
                            <FaTimes className="h-5 w-5" />
                        </button>

                        <h2 className="text-2xl font-semibold mb-4">Page Settings</h2>

                        <div className="border-b border-gray-200 mb-4">
                            <nav className="-mb-px flex space-x-8">
                                <button
                                    onClick={() => setActiveTab('Page')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Page'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Page
                                </button>
                                <button
                                    onClick={() => setActiveTab('Layout')}
                                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'Layout'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    Layout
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
                                                Auto Width
                                            </label>
                                        </div>
                                        <p className="text-sm text-gray-500 pl-6">
                                            {layoutSettings.autoWidth
                                                ? 'Khi Auto Width được bật, trang sẽ tự động điều chỉnh kích thước theo màn hình theo thiết bị trong chế độ Xem trước và Xuất bản.'
                                                : 'Khi Auto Width được tắt, trang sẽ sử dụng kích thước đã chỉ định trong tất cả các chế độ.'}
                                        </p>
                                    </div>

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
                                            Layout Height (px):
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

                                    <div>
                                        <label htmlFor="template" className="block text-gray-700">
                                            Template:
                                        </label>
                                        <select
                                            id="template"
                                            value={layoutSettings.template}
                                            onChange={(e) =>
                                                setLayoutSettings((prev) => ({
                                                    ...prev,
                                                    template: e.target.value,
                                                }))
                                            }
                                            className="mt-1 block w-full bg-white border border-gray-300 text-gray-700 py-2 px-3 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            {templateOptions.map((option) => (
                                                <option key={option.id} value={option.id}>
                                                    {option.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}

                            {activeTab === 'Page' && (
                                <>
                                    <div>
                                        <label htmlFor="pageTitle" className="block text-gray-700">
                                            Page Title:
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
                                            placeholder="Page Title"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="pageDescription" className="block text-gray-700">
                                            Page Description:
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
                                            placeholder="Page Description"
                                        ></textarea>
                                    </div>

                                    <div>
                                        <label htmlFor="customPath" className="block text-gray-700">
                                            Custom Path:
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
                                                placeholder="Nhập đường dẫn tùy chỉnh, ví dụ: about-us"
                                            />
                                        </div>

                                        {isCheckingPath && (
                                            <p className="text-sm text-gray-500 mt-1">Đang kiểm tra đường dẫn...</p>
                                        )}
                                        {!isCheckingPath && customPathError && (
                                            <p className="text-sm text-red-500 mt-1">{customPathError}</p>
                                        )}
                                        {!isCheckingPath && customPathValid && pageSEOConfig.path && (
                                            <p className="text-sm text-gray-500 mt-1">Đường dẫn sẽ có dạng: <strong>yourdomain.com/{pageSEOConfig.path}</strong></p>
                                        )}
                                    </div>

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

                                    <div>
                                        <label htmlFor="category" className="block text-gray-700 mb-2">
                                            Category:
                                        </label>
                                        <div className="flex items-center space-x-4">
                                            <div className="relative w-full">
                                                <select
                                                    id="category"
                                                    value={pageSettings.category.id}
                                                    onChange={(e) => {
                                                        const selectedCategory = categories.find(cat => cat.id === e.target.value);
                                                        if (selectedCategory) {
                                                            setPageSettings((prev) => ({
                                                                ...prev,
                                                                category: selectedCategory,
                                                            }));
                                                        }
                                                    }}
                                                    className="mt-1 block w-full bg-white border border-gray-300 text-gray-700 py-2 pl-3 pr-10 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                                >
                                                    <option value="">-- Chọn Category --</option>
                                                    {categories.map((category) => (
                                                        <option key={category.id} value={category.id}>
                                                            {category.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                {pageSettings.category.id && (
                                                    <span
                                                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                                                        style={{ top: '50%', transform: 'translateY(-50%)' }}
                                                    >
                                                        <span
                                                            className="h-3 w-3 rounded-full"
                                                            style={{ backgroundColor: pageSettings.category.color }}
                                                        ></span>
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setIsCreatingCategory(true)}
                                                className="p-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors duration-200 flex items-center justify-center"
                                                aria-label="Tạo mới Category"
                                            >
                                                <FaPlus className="h-4 w-4" />
                                            </button>
                                        </div>
                                        {isCreatingCategory && (
                                            <div className="mt-4 p-4 border border-gray-300 rounded-md">
                                                <h4 className="text-lg font-medium mb-2">Tạo mới Category</h4>
                                                <div className="mb-2">
                                                    <label htmlFor="newCategoryName" className="block text-gray-700">
                                                        Tên Category:
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="newCategoryName"
                                                        value={newCategoryName}
                                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                                        className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                                                        placeholder="Tên Category"
                                                    />
                                                </div>
                                                <div className="mb-2">
                                                    <label htmlFor="newCategoryColor" className="block text-gray-700">
                                                        Màu Category:
                                                    </label>
                                                    <input
                                                        type="color"
                                                        id="newCategoryColor"
                                                        value={newCategoryColor}
                                                        onChange={(e) => setNewCategoryColor(e.target.value)}
                                                        className="mt-1 w-16 h-10 border-none p-0"
                                                    />
                                                </div>
                                                <div className="flex justify-end space-x-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsCreatingCategory(false)}
                                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors duration-200"
                                                    >
                                                        Hủy
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleAddCategory}
                                                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                                                    >
                                                        Thêm
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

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

                        <div className="mt-6 flex justify-end space-x-2">

                            <button
                                onClick={handleCancel}
                                disabled={isSaving}
                                className={`px-4 py-2 rounded transition-colors duration-200 ${isSaving ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-300 text-gray-700 hover:bg-gray-400'}`}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className={`px-4 py-2 rounded transition-colors duration-200 ${isSaving ? 'bg-blue-300 text-white cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                            >
                                {isSaving ? 'Đang lưu...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PageSettingsDialog;
