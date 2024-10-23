// components/Header.tsx

import React, { FC, useEffect, useState } from 'react';
import { FiSave, FiEye, FiSettings, FiEdit, FiUpload, FiArrowLeft } from 'react-icons/fi';
import { Tooltip } from '@mui/material';
import { Project } from '@/types/project';
import ProjectSettingsModal from './Modal/ProjectSettingsModal';
import Link from 'next/link';

interface HeaderProps {
    showPreview: boolean;
    handlePreview: () => void;
    handleEdit: () => void;
    handleSave: () => void;
    handlePublish: () => void;
    pageName: string;
    projectData: Project;
    setIsSettingsOpen: (bool: boolean) => void;
    isSettingsOpen: boolean
}

const Header: FC<HeaderProps> = ({
    showPreview,
    handlePreview,
    handleEdit,
    handleSave,
    handlePublish,
    pageName,
    projectData,
    setIsSettingsOpen,
    isSettingsOpen

}) => {

    const toggleSettings = () => {
        setIsSettingsOpen(!isSettingsOpen);
    };

    const pageListOptions = projectData.page_layouts.map(page => ({ value: page.documentId, name: page.title }));
    const defaultPage = { name: projectData.default_page?.title ?? '', value: projectData.default_page?.documentId ?? '' };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey) {
                switch (event.key) {
                    case 's':
                        handleSave();
                        event.preventDefault();
                        break;
                    case 'p':
                        handlePreview();
                        event.preventDefault();
                        break;
                    case 'e':
                        handleEdit();
                        event.preventDefault();
                        break;
                    default:
                        break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown, { passive: false });
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleSave, handlePreview, handleEdit]);

    return (
        <>
            <header className="flex justify-between items-center bg-gray-900 text-white px-4 py-2">
                {/* Nút quay về trang chủ và tiêu đề */}
                <div className="flex items-center space-x-2">
                    <Link href="/projects" passHref legacyBehavior>
                        <a className="flex items-center space-x-2">
                            <Tooltip title="Quay về trang chủ">
                                <FiArrowLeft className="text-lg" />
                            </Tooltip>
                        </a>
                    </Link>
                    <h1 className="text-lg font-bold">UYU</h1>
                </div>

                {/* Tên trang hiện tại */}
                <div className="flex-1 text-center px-4 truncate max-w-[50%]">
                    <span className="text-md font-medium" title={pageName}>
                        {pageName}
                    </span>
                </div>

                {/* Các nút nằm bên phải */}
                <div className="flex items-center space-x-2">
                    {!showPreview ? (
                        <>
                            <Tooltip title="Cài đặt dự án">
                                <button
                                    onClick={toggleSettings}
                                    className="p-1 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                >
                                    <FiSettings className="text-lg" />
                                </button>
                            </Tooltip>
                            <Tooltip title="Xuất bản">
                                <button
                                    onClick={handlePublish}
                                    className="p-1 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                >
                                    <FiUpload className="text-lg" />
                                </button>
                            </Tooltip>
                            <Tooltip title="Lưu (Ctrl/Cmd + S)">
                                <button
                                    onClick={handleSave}
                                    className="p-1 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                >
                                    <FiSave className="text-lg" />
                                </button>
                            </Tooltip>
                            <Tooltip title="Xem trước (Ctrl/Cmd + P)">
                                <button
                                    onClick={handlePreview}
                                    className="p-1 bg-gray-600 text-white rounded-md hover:bg-gray-500 focus:outline-none transition duration-300"
                                >
                                    <FiEye className="text-lg" />
                                </button>
                            </Tooltip>
                        </>
                    ) : (
                        <Tooltip title="Chỉnh sửa (Ctrl/Cmd + E)">
                            <button
                                onClick={handleEdit}
                                className="p-1 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none transition duration-300"
                            >
                                <FiEdit className="text-lg" />
                            </button>
                        </Tooltip>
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
