// components/Header.tsx

import React, { FC, useState } from 'react';
import { FiSave, FiEye, FiSettings, FiEdit, FiUpload } from 'react-icons/fi';
import ProjectSettingsModal from './ProjectSettingsModal'; // Component cho popup cài đặt dự án
import { Project } from '@/types/project';

interface HeaderProps {
    showPreview: boolean;
    handlePreview: () => void;
    handleEdit: () => void;
    handleSave: () => void;
    handlePublish: () => void;
    pageName: string;
    projectData: Project;
}

const Header: FC<HeaderProps> = ({
    showPreview,
    handlePreview,
    handleEdit,
    handleSave,
    handlePublish,
    pageName,
    projectData
}) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const toggleSettings = () => {
        setIsSettingsOpen(!isSettingsOpen);
    };

    const pageListOptions = projectData.page_layouts.map(page => ({ value: page.documentId, name: page.title }))

    const defaultPage = { name: projectData.default_page?.title ?? '', value: projectData.default_page?.documentId ?? '' }

    return (
        <>
            <header className="flex justify-between items-center bg-gray-900 text-white p-4 shadow-md">
                <a href="/" className="flex items-center space-x-2">
                    <h1 className="text-xl font-bold">X Builder</h1>
                </a>

                <div className="flex-1 text-center px-4  truncate max-w-[50%]">
                    <span
                        className="text-lg font-medium"
                        title={pageName}
                    >
                        {pageName}
                    </span>
                </div>

                {/* Các nút nằm bên phải */}
                <div className="flex items-center space-x-3">
                    {!showPreview ? (
                        <>
                            <button
                                onClick={toggleSettings}
                                className="flex items-center p-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                title="Project Settings"
                            >
                                <FiSettings className="mr-1" />
                                <span className="hidden sm:inline">Project Settings</span>
                            </button>
                            <button
                                onClick={handlePublish}
                                className="flex items-center p-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                title="Publish"
                            >
                                <FiUpload className="mr-1" />
                                <span className="hidden sm:inline">Publish</span>
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex items-center p-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                title="Save"
                            >
                                <FiSave className="mr-1" />
                                <span className="hidden sm:inline">Save</span>
                            </button>

                            <button
                                onClick={handlePreview}
                                className="flex items-center p-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                title="Preview"
                            >
                                <FiEye className="mr-1" />
                                <span className="hidden sm:inline">Preview</span>
                            </button>

                        </>
                    ) : (
                        <button
                            onClick={handleEdit}
                            className="flex items-center p-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none transition duration-300"
                            title="Edit"
                        >
                            <FiEdit className="mr-1" />
                            <span className="hidden sm:inline">Edit</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Popup cài đặt dự án */}
            {isSettingsOpen && (
                <ProjectSettingsModal
                    onClose={toggleSettings}
                    initialSettings={{
                        projectName: projectData.name ?? '',
                        customSubdomain: projectData.subdomain,
                        customDomain: projectData.domain || '',
                        defaultPage,
                        pageListOptions
                    }}
                />
            )}
        </>
    );
};

export default Header;
