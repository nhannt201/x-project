
import { updateProjectAction } from '@/app/actions/projectActions';
import { useParams } from 'next/navigation';
import React, { FC, useState, useEffect, useRef } from 'react';
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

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

const disallowedDomains = ['.invalid', '.test', '.example'];

const ProjectSettingsModal: FC<ProjectSettingsModalProps> = ({ onClose, initialSettings }) => {
    const { projectId } = useParams<{ projectId: string }>()
    const [activeTab, setActiveTab] = useState<'general' | 'advanced'>('general');
    const [projectName, setProjectName] = useState(initialSettings?.projectName || '');
    const [customSubdomain, setCustomSubdomain] = useState(initialSettings?.customSubdomain || '');
    const [customDomain, setCustomDomain] = useState(initialSettings?.customDomain || '');
    const [defaultPage, setDefaultPage] = useState(initialSettings?.defaultPage || { name: 'None', value: '' }); // Thêm state cho defaultPage
    const [errors, setErrors] = useState<{ subdomain: string; domain: string }>({ subdomain: '', domain: '' });
    const firstInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Focus vào trường nhập liệu đầu tiên khi modal mở
        firstInputRef.current?.focus();
    }, []);

    const validateSubdomain = (value: string) => {
        // Cho phép chỉ một subdomain, không được chứa dấu chấm
        const regex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
        return regex.test(value);
    };

    const validateDomain = (value: string) => {
        // Domain phải là root domain, không có subdomain
        const regex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
        const isValidFormat = regex.test(value);
        const isAllowed = !disallowedDomains.some(disallowed => value.endsWith(disallowed));
        return isValidFormat && isAllowed;
    };

    const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setCustomSubdomain(value);
        if (value && !validateSubdomain(value)) {
            setErrors(prev => ({ ...prev, subdomain: 'Invalid subdomain. Only lowercase letters, numbers, and hyphens are allowed without dots.' }));
        } else {
            setErrors(prev => ({ ...prev, subdomain: '' }));
        }
    };

    const handleDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setCustomDomain(value);
        if (value && !validateDomain(value)) {
            setErrors(prev => ({ ...prev, domain: 'Invalid domain. Please enter a root domain without subdomains and not in the disallowed list.' }));
        } else {
            setErrors(prev => ({ ...prev, domain: '' }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        let valid = true;
        let newErrors = { subdomain: '', domain: '' };

        if (customSubdomain && !validateSubdomain(customSubdomain)) {
            valid = false;
            newErrors.subdomain = 'Invalid subdomain. Only lowercase letters, numbers, and hyphens are allowed without dots.';
        }

        if (customDomain && !validateDomain(customDomain)) {
            valid = false;
            newErrors.domain = 'Invalid domain. Please enter a root domain without subdomains and not in the disallowed list.';
        }

        setErrors(newErrors);

        if (valid) {
            await updateProjectAction(projectId, { name: projectName, subdomain: customSubdomain, domain: customDomain, default_page: defaultPage })
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white text-gray-900 p-6 rounded-md w-full max-w-2xl mx-4 md:mx-0 shadow-lg relative">
                {/* Nút đóng modal */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
                    aria-label="Close"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-2xl font-bold mb-6 text-left">Project Settings</h2>

                {/* Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('general')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'general'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            General
                        </button>
                        <button
                            onClick={() => setActiveTab('advanced')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'advanced'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            Advanced
                        </button>
                    </nav>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    {activeTab === 'general' && (
                        <div className="space-y-6">
                            {/* Project Name */}
                            <div>
                                <label htmlFor="projectName" className="block text-sm font-medium mb-1">
                                    Project Name
                                </label>
                                <input
                                    type="text"
                                    id="projectName"
                                    ref={firstInputRef}
                                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter project name"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Custom Subdomain */}
                            <div>
                                <label htmlFor="customSubdomain" className="block text-sm font-medium mb-1">
                                    Custom Subdomain
                                </label>
                                <div className="flex">
                                    <input
                                        type="text"
                                        id="customSubdomain"
                                        className={`flex-1 p-3 border ${errors.subdomain ? 'border-red-500' : 'border-gray-300'
                                            } rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        placeholder="Enter subdomain"
                                        value={customSubdomain}
                                        onChange={handleSubdomainChange}
                                    />
                                    <span className="inline-flex items-center px-3 py-3 bg-gray-200 text-gray-700 border border-l-0 border-gray-300 rounded-r-md">
                                        .domain.com
                                    </span>
                                </div>
                                {errors.subdomain ? (
                                    <p className="mt-1 text-sm text-red-600 flex items-center">
                                        <FiAlertCircle className="mr-1" />
                                        {errors.subdomain}
                                    </p>
                                ) : (
                                    customSubdomain && (
                                        <p className="mt-1 text-sm text-green-600 flex items-center">
                                            <FiCheckCircle className="mr-1" />
                                            Subdomain is valid
                                        </p>
                                    )
                                )}
                            </div>

                            {/* Default Page */}
                            <div>
                                <label htmlFor="defaultPage" className="block text-sm font-medium mb-1">
                                    Default Page
                                </label>
                                <select
                                    id="defaultPage"
                                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={defaultPage.value}
                                    onChange={(e) => setDefaultPage(e.target.value)}
                                >
                                    {initialSettings?.pageListOptions.map((o: { name: string, value: string }) => {
                                        return <option value={o.value} key={o.value} >{o.name}</option>
                                    })}

                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'advanced' && (
                        <div className="space-y-6">
                            {/* Custom Domain */}
                            <div>
                                <label htmlFor="customDomain" className="block text-sm font-medium mb-1">
                                    Custom Domain
                                </label>
                                <input
                                    type="text"
                                    id="customDomain"
                                    className={`w-full p-3 border ${errors.domain ? 'border-red-500' : 'border-gray-300'
                                        } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                    placeholder="Enter custom domain (e.g., example.com)"
                                    value={customDomain}
                                    onChange={handleDomainChange}
                                />
                                {errors.domain ? (
                                    <p className="mt-1 text-sm text-red-600 flex items-center">
                                        <FiAlertCircle className="mr-1" />
                                        {errors.domain}
                                    </p>
                                ) : (
                                    customDomain && (
                                        <p className="mt-1 text-sm text-green-600 flex items-center">
                                            <FiCheckCircle className="mr-1" />
                                            Domain is valid
                                        </p>
                                    )
                                )}
                            </div>

                            {/* DNS Instructions */}
                            <div className="bg-gray-100 p-4 rounded-md">
                                <h4 className="text-sm font-medium mb-2">DNS Instructions</h4>
                                <p className="text-sm text-gray-700">
                                    Please point your domain to IP <strong>123.456.xxx</strong> using an A record.
                                </p>
                                <p className="text-sm text-gray-700 mt-2">
                                    Example:
                                    <br />
                                    <code className="bg-gray-200 px-2 py-1 rounded">A @ 123.456.xxx</code>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="mt-8 flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                            Cancel
                        </button>
                        <button

                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectSettingsModal;
