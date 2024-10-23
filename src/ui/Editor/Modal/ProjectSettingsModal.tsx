import { updateProjectAction, checkSubdomainAction, checkDomainAction } from '@/app/actions/projectActions';
import { useParams } from 'next/navigation';
import React, { FC, useState, useEffect, useRef } from 'react';
import { FiCheckCircle, FiAlertCircle, FiChevronRight } from 'react-icons/fi';
import debounce from 'lodash.debounce';
import { useRouter } from 'next/navigation';

interface ProjectSettingsModalProps {
    onClose: () => void;
    initialSettings?: {
        projectName: string;
        customSubdomain: string;
        customDomain: string;
        defaultPage: { name: string, value: string };
        pageListOptions: { name: string, value: string }[]
    };
}

const disallowedDomains = [
    '.tk', '.ml', '.ga', '.cf', '.gq',
    '.cc', '.cu.cc', '.co.nf', '.com.co',
    '.com.nf', '.com.af', '.org.co', '.org.nf',
    '.net.co', '.net.nf', '.eu.org', '.uk.to',
    '.rocks', '.site', '.xyz', '.top',
    '.club', '.online', '.space', '.store',
    '.fun', '.vip', '.work', '.win',
    '.icu'
];

const ProjectSettingsModal: FC<ProjectSettingsModalProps> = ({ onClose, initialSettings }) => {
    const { projectId } = useParams<{ projectId: string }>();
    const [activeTab, setActiveTab] = useState<'chung' | 'nangcao'>('chung');
    const [projectName, setProjectName] = useState(initialSettings?.projectName || '');
    const [customSubdomain, setCustomSubdomain] = useState(initialSettings?.customSubdomain || '');
    const [customDomain, setCustomDomain] = useState(initialSettings?.customDomain || '');
    const [defaultPage, setDefaultPage] = useState(initialSettings?.defaultPage || { name: 'Không có', value: '' });
    const [errors, setErrors] = useState<{ subdomain: string; domain: string }>({ subdomain: '', domain: '' });
    const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);
    const [subdomainExists, setSubdomainExists] = useState(false);
    const [isCheckingDomain, setIsCheckingDomain] = useState(false);
    const [domainExists, setDomainExists] = useState(false);
    const firstInputRef = useRef<HTMLInputElement>(null);
    const route = useRouter()

    useEffect(() => {
        firstInputRef.current?.focus();
    }, []);

    const debouncedCheckSubdomain = useRef(
        debounce(async (value: string) => {
            if (value) {
                setIsCheckingSubdomain(true);
                try {
                    const response = await checkSubdomainAction(value);
                    setSubdomainExists(response.exists);
                    if (response.exists) {
                        setErrors(prev => ({ ...prev, subdomain: 'Subdomain đã tồn tại. Vui lòng chọn subdomain khác.' }));
                    } else {
                        setErrors(prev => ({ ...prev, subdomain: '' }));
                    }
                } catch {
                    setErrors(prev => ({ ...prev, subdomain: 'Đã xảy ra lỗi khi kiểm tra subdomain.' }));
                } finally {
                    setIsCheckingSubdomain(false);
                }
            } else {
                setSubdomainExists(false);
                setErrors(prev => ({ ...prev, subdomain: '' }));
            }
        }, 500)
    ).current;

    const debouncedCheckDomain = useRef(
        debounce(async (value: string) => {
            if (value) {
                setIsCheckingDomain(true);
                try {
                    const response = await checkDomainAction(value);
                    setDomainExists(response.exists);
                    if (response.exists) {
                        setErrors(prev => ({ ...prev, domain: 'Tên miền đã tồn tại. Vui lòng chọn tên miền khác.' }));
                    } else {
                        setErrors(prev => ({ ...prev, domain: '' }));
                    }
                } catch {
                    setErrors(prev => ({ ...prev, domain: 'Đã xảy ra lỗi khi kiểm tra tên miền.' }));
                } finally {
                    setIsCheckingDomain(false);
                }
            } else {
                setDomainExists(false);
                setErrors(prev => ({ ...prev, domain: '' }));
            }
        }, 500)
    ).current;

    const validateSubdomain = (value: string) => {
        const regex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
        return regex.test(value);
    };

    const validateDomain = (value: string) => {
        const regex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
        const isValidFormat = regex.test(value);
        const isAllowed = !disallowedDomains.some(disallowed => value.endsWith(disallowed));
        return isValidFormat && isAllowed;
    };

    const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setCustomSubdomain(value);
        setSubdomainExists(false);

        if (value && !validateSubdomain(value)) {
            setErrors(prev => ({ ...prev, subdomain: 'Subdomain không hợp lệ. Chỉ cho phép chữ thường, số và dấu gạch ngang mà không có dấu chấm.' }));
        } else {
            setErrors(prev => ({ ...prev, subdomain: '' }));
            debouncedCheckSubdomain(value);
        }
    };

    const handleDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setCustomDomain(value);
        setDomainExists(false);

        if (value && !validateDomain(value)) {
            setErrors(prev => ({ ...prev, domain: 'Tên miền không hợp lệ. Vui lòng nhập tên miền gốc mà không có subdomain và không nằm trong danh sách bị cấm.' }));
        } else {
            setErrors(prev => ({ ...prev, domain: '' }));
            debouncedCheckDomain(value);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        let valid = true;
        let newErrors = { subdomain: '', domain: '' };

        if (customSubdomain && !validateSubdomain(customSubdomain)) {
            valid = false;
            newErrors.subdomain = 'Subdomain không hợp lệ. Chỉ cho phép chữ thường, số và dấu gạch ngang mà không có dấu chấm.';
        }

        if (customDomain && !validateDomain(customDomain)) {
            valid = false;
            newErrors.domain = 'Tên miền không hợp lệ. Vui lòng nhập tên miền gốc mà không có subdomain và không nằm trong danh sách bị cấm.';
        }

        if (subdomainExists) {
            valid = false;
            newErrors.subdomain = 'Subdomain đã tồn tại. Vui lòng chọn subdomain khác.';
        }

        if (domainExists) {
            valid = false;
            newErrors.domain = 'Tên miền đã tồn tại. Vui lòng chọn tên miền khác.';
        }

        setErrors(newErrors);

        if (valid) {
            try {
                await updateProjectAction(projectId, {
                    name: projectName,
                    subdomain: customSubdomain,
                    domain: customDomain,
                    default_page: defaultPage.value
                });
                route.refresh()
                onClose();
            } catch (error) {
                console.error('Đã xảy ra lỗi khi cập nhật dự án:', error);
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white text-gray-900 rounded-md w-full max-w-2xl mx-4 md:mx-0 shadow-lg relative flex flex-col max-h-screen p-6">
                {/* Nút đóng modal */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
                    aria-label="Đóng"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-2xl font-bold mb-4 text-left">Cài Đặt Dự Án</h2>

                {/* Tabs */}
                <div className="mb-4 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('chung')}
                            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'chung'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            Chung
                        </button>
                        <button
                            onClick={() => setActiveTab('nangcao')}
                            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'nangcao'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            Nâng Cao
                        </button>
                    </nav>
                </div>

                {/* Nội Dung Form với cuộn nếu cần */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                    {activeTab === 'chung' && (
                        <div className="space-y-4">
                            {/* Tên Dự Án */}
                            <div className="mb-4">
                                <label htmlFor="projectName" className="block text-sm font-medium mb-1">
                                    Tên Dự Án
                                </label>
                                <input
                                    type="text"
                                    id="projectName"
                                    ref={firstInputRef}
                                    className="w-full p-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Nhập tên dự án"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Subdomain Tùy Chỉnh */}
                            <div className="mb-4">
                                <label htmlFor="customSubdomain" className="block text-sm font-medium mb-1">
                                    Subdomain Tùy Chỉnh
                                </label>
                                <div className="flex">
                                    <input
                                        type="text"
                                        id="customSubdomain"
                                        className={`flex-1 p-2 px-4 border ${errors.subdomain ? 'border-red-500' : 'border-gray-300'
                                            } rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        placeholder="Nhập subdomain"
                                        value={customSubdomain}
                                        onChange={handleSubdomainChange}
                                    />
                                    <span className="inline-flex items-center px-3 py-2 bg-gray-200 text-gray-700 border border-l-0 border-gray-300 rounded-r-md">
                                        .uyu.vn
                                    </span>
                                </div>
                                {isCheckingSubdomain && (
                                    <p className="mt-1 text-sm text-blue-600 flex items-center">
                                        Đang kiểm tra subdomain...
                                    </p>
                                )}
                                {errors.subdomain ? (
                                    <p className="mt-1 text-sm text-red-600 flex items-center">
                                        <FiAlertCircle className="mr-1" />
                                        {errors.subdomain}
                                    </p>
                                ) : (
                                    customSubdomain && !isCheckingSubdomain && !subdomainExists && (
                                        <p className="mt-1 text-sm text-green-600 flex items-center">
                                            <FiCheckCircle className="mr-1" />
                                            Subdomain hợp lệ
                                        </p>
                                    )
                                )}
                            </div>

                            {/* Trang Mặc Định */}
                            <div className="mb-4">
                                <label htmlFor="defaultPage" className="block text-sm font-medium mb-1">
                                    Trang Mặc Định
                                </label>
                                <select
                                    id="defaultPage"
                                    className="w-full p-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={defaultPage.value}
                                    onChange={(e) => setDefaultPage({ name: e.target.options[e.target.selectedIndex].text, value: e.target.value })}
                                >
                                    {initialSettings?.pageListOptions.map((o: { name: string, value: string }) => (
                                        <option value={o.value} key={o.value}>{o.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'nangcao' && (
                        <div className="space-y-4">
                            {/* Tên Miền Tùy Chỉnh */}
                            <div className="mb-4">
                                <label htmlFor="customDomain" className="block text-sm font-medium mb-1">
                                    Tên Miền Tùy Chỉnh
                                </label>
                                <input
                                    type="text"
                                    id="customDomain"
                                    className={`w-full p-2 px-4 border ${errors.domain ? 'border-red-500' : 'border-gray-300'
                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                    placeholder="Nhập tên miền tùy chỉnh (ví dụ: example.com)"
                                    value={customDomain}
                                    onChange={handleDomainChange}
                                />
                                {isCheckingDomain && (
                                    <p className="mt-1 text-sm text-blue-600 flex items-center">
                                        Đang kiểm tra tên miền...
                                    </p>
                                )}
                                {errors.domain ? (
                                    <p className="mt-1 text-sm text-red-600 flex items-center">
                                        <FiAlertCircle className="mr-1" />
                                        {errors.domain}
                                    </p>
                                ) : (
                                    customDomain && !isCheckingDomain && !domainExists && (
                                        <p className="mt-1 text-sm text-green-600 flex items-center">
                                            <FiCheckCircle className="mr-1" />
                                            Tên miền hợp lệ
                                        </p>
                                    )
                                )}
                            </div>

                            {/* Hướng Dẫn DNS */}
                            <div className="bg-gray-100 p-4 rounded-md">
                                <h4 className="text-lg font-semibold mb-2 flex items-center">
                                    <FiChevronRight className="mr-2 text-blue-600" />
                                    Hướng Dẫn Cài Đặt DNS
                                </h4>
                                <ol className="list-decimal list-inside space-y-3 text-sm">
                                    <li>
                                        <span className="font-medium">Đăng nhập</span> vào tài khoản quản lý DNS của bạn tại nhà cung cấp tên miền (ví dụ: GoDaddy, Namecheap, Cloudflare, v.v.).
                                    </li>
                                    <li>
                                        <span className="font-medium">Đi tới phần quản lý DNS</span> cho tên miền bạn muốn kết nối.
                                    </li>
                                    <li>
                                        <span className="font-medium">Thêm một bản ghi CNAME mới:</span>
                                        <ul className="list-disc list-inside mt-2 ml-4 space-y-1">
                                            <li>
                                                <span className="font-semibold">Tên:</span> <code>@</code> hoặc tên subdomain bạn đã nhập.
                                            </li>
                                            <li>
                                                <span className="font-semibold">Loại:</span> CNAME
                                            </li>
                                            <li>
                                                <span className="font-semibold">Giá trị:</span> <code>uyu.vn</code>
                                            </li>
                                            <li>
                                                <span className="font-semibold">TTL:</span> Mặc định hoặc 1 giờ.
                                            </li>
                                        </ul>
                                    </li>
                                    <li>
                                        <span className="font-medium">Lưu các thay đổi</span> và chờ khoảng từ 5 phút đến 48 giờ để các thay đổi DNS được cập nhật toàn cầu.
                                    </li>
                                    <li>
                                        <span className="font-medium">Kiểm tra kết nối</span> tên miền của bạn trong trang cài đặt của dự án này để xác nhận rằng tên miền đã được kết nối thành công.
                                    </li>
                                </ol>
                                <p className="mt-3 text-sm text-gray-700">
                                    <strong>Lưu ý:</strong> Các bước cụ thể có thể khác nhau tùy thuộc vào nhà cung cấp dịch vụ tên miền của bạn. Nếu gặp khó khăn, vui lòng tham khảo tài liệu hỗ trợ của nhà cung cấp hoặc liên hệ với bộ phận hỗ trợ kỹ thuật của chúng tôi.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Nút Hành Động */}
                    <div className="mt-6 flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                            Hủy Bỏ
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Lưu Thay Đổi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectSettingsModal;
