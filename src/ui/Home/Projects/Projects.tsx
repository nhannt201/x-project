'use client';

import { useState, useRef, useEffect } from 'react';
import { FaThList, FaTh, FaPlus, FaSearch } from 'react-icons/fa';
import ActionMenu from './ActionMenu';
import NewProjectModal from './NewProjectModal';
import { Project } from '@/types/project';
import Image from 'next/image'
import { deleteProjectAction } from '@/app/actions/projectActions';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ProjectsProps {
    data: Project[]
}

export default function ProjectsPage({ data: projects }: ProjectsProps) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'updatedAt'>('name');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
    // const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState<{ isOpen: boolean, projectId: string | null }>({ isOpen: false, projectId: null });
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<{ isOpen: boolean, projectId: string | null }>({ isOpen: false, projectId: null });
    const actionMenuRef = useRef<HTMLDivElement | null>(null);
    // const [newProjectName, setNewProjectName] = useState('');
    const route = useRouter()

    const handleClickOutside = (event: MouseEvent) => {
        if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
            setOpenActionMenuId(null);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleDelete = (projectId: string) => {
        setIsDeleteModalOpen({ isOpen: true, projectId });
    };

    const confirmDelete = async () => {
        await deleteProjectAction(isDeleteModalOpen.projectId!, { is_deleted: true })
        setIsDeleteModalOpen({ isOpen: false, projectId: null });
        route.refresh()
    };

    // const handleDuplicate = (projectId: string) => {
    //     setIsDuplicateModalOpen({ isOpen: true, projectId });
    // };

    // const confirmDuplicate = () => {
    //     if (newProjectName.trim()) {
    //         console.log('Duplicated project with id:', isDuplicateModalOpen.projectId, 'as new project:', newProjectName);
    //         setIsDuplicateModalOpen({ isOpen: false, projectId: null });
    //         setNewProjectName('');
    //     }
    // };

    const filteredProjects = projects
        .filter((project) =>
            project.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'name') {
                return a.name.localeCompare(b.name);
            }
            return new Date(b[sortBy]).getTime() - new Date(a[sortBy]).getTime();
        });

    return (
        <div className="p-4">
            {/* Thanh công cụ trên */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Projects</h2>
                <div className="flex items-center space-x-2">
                    {/* Sắp xếp */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="py-2 px-3 bg-gray-200 rounded-md"
                    >
                        <option value="name">Sắp xếp theo Tên</option>
                        <option value="createdAt">Sắp xếp theo Ngày tạo</option>
                        <option value="updatedAt">Sắp xếp theo Ngày cập nhật</option>
                    </select>
                    {/* Tìm kiếm */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Tìm kiếm Projects"
                            className="pl-10 pr-4 py-2 border rounded-md bg-gray-200 text-gray-800"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-3 text-gray-600" />
                    </div>

                    {/* Nút tạo Project mới */}
                    <button
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <FaPlus className="mr-2" />
                        New Project
                    </button>

                    {/* Chuyển đổi chế độ xem */}
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-gray-300' : ''}`}
                    >
                        <FaThList />
                    </button>
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-300' : ''}`}
                    >
                        <FaTh />
                    </button>
                </div>
            </div>

            {/* Danh sách Projects */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {filteredProjects.map((project) => (
                        <div
                            key={project.documentId}
                            className="bg-white rounded-md overflow-hidden shadow-md relative hover:shadow-lg transition-shadow duration-300"
                        >
                            <Link
                                href={`/projects/${project.documentId}/${project.default_page?.documentId}/edit`}
                                className="block"
                                prefetch
                            >
                                <Image
                                    src={project.cover ?? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='}
                                    alt="Landscape picture"
                                    className="w-full h-32 object-cover"
                                    width={300}
                                    height={300}
                                />
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{project.name}</h3>
                                    <p className="text-sm text-gray-500" suppressHydrationWarning>
                                        Ngày tạo: {new Date(project.createdAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-500" suppressHydrationWarning>
                                        Cập nhật: {new Date(project.updatedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </Link>
                            {/* Nút hành động */}
                            <div className="absolute top-2 right-2" ref={actionMenuRef}>
                                <ActionMenu
                                    onOpen={() => setOpenActionMenuId(project.documentId)}
                                    onClose={() => setOpenActionMenuId(null)}
                                    onDelete={() => handleDelete(project.documentId)}
                                    // onDuplicate={() => handleDuplicate(project.documentId)}
                                    isOpen={openActionMenuId === project.documentId}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                // Chế độ xem danh sách
                <div>
                    {filteredProjects.map((project) => (
                        <div
                            key={project.documentId}
                            className="flex items-center bg-white rounded-md shadow-md mb-4 hover:shadow-lg transition-shadow duration-300"
                        >
                            <Link
                                href={`/projects/${project.documentId}/${project.default_page?.documentId}/edit`}
                                className="flex items-center flex-1" prefetch
                            >
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{project.name}</h3>
                                    <p className="text-sm text-gray-500">
                                        Ngày tạo: {new Date(project.createdAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Cập nhật: {new Date(project.updatedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </Link>
                            {/* Nút hành động */}
                            <div className="relative mr-4" ref={actionMenuRef}>
                                <ActionMenu
                                    onOpen={() => setOpenActionMenuId(project.documentId)}
                                    onClose={() => setOpenActionMenuId(null)}
                                    onDelete={() => handleDelete(project.documentId)}
                                    // onDuplicate={() => handleDuplicate(project.documentId)}
                                    isOpen={openActionMenuId === project.documentId}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal tạo Project mới */}
            <NewProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            {/* Popup nhân bản Project */}
            {/* {isDuplicateModalOpen.isOpen && (
                <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-20">
                    <div className="bg-white p-6 rounded-md shadow-lg w-96 relative">
                        <h2 className="text-xl font-semibold mb-4">Nhân bản Dự án</h2>
                        <input
                            type="text"
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            placeholder="Nhập tên cho dự án mới"
                            className="w-full px-4 py-2 mb-4 border rounded-md"
                        />
                        <div className="flex justify-end space-x-2">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                                onClick={() => setIsDuplicateModalOpen({ isOpen: false, projectId: null })}
                            >
                                Hủy
                            </button>
                            <button
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                onClick={confirmDuplicate}
                            >
                                Nhân bản
                            </button>
                        </div>
                    </div>
                </div>
            )} */}

            {/* Popup xóa Project */}
            {isDeleteModalOpen.isOpen && (
                <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-20">
                    <div className="bg-white p-6 rounded-md shadow-lg w-96 relative">
                        <h2 className="text-xl font-semibold mb-4">Xóa Dự án</h2>
                        <p className="mb-4">Bạn có chắc chắn muốn xóa dự án này không?</p>
                        <div className="flex justify-end space-x-2">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                                onClick={() => setIsDeleteModalOpen({ isOpen: false, projectId: null })}
                            >
                                Hủy
                            </button>
                            <button
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                                onClick={confirmDelete}
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
