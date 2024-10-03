'use client';

import { useState, useEffect } from 'react';
import { FaThList, FaTh, FaPlus, FaSearch } from 'react-icons/fa';
import ActionMenu from './ActionMenu';
import NewProjectModal from './NewProjectModal';

interface Project {
    id: number;
    name: string;
    status: 'Published' | 'Draft';
    thumbnail: string;
    createdAt: string;
    updatedAt: string;
}

export default function ProjectsPage() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [projects, setProjects] = useState<Project[]>([]);
    const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'updatedAt'>('name');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Sử dụng ảnh mặc định cho thumbnail
    useEffect(() => {
        const sampleProjects = [
            { id: 1, name: 'Project One', status: 'Published' },
            { id: 2, name: 'Project Two', status: 'Draft' },
            { id: 3, name: 'Project Three', status: 'Published' },
            // Thêm các project khác nếu cần
        ];

        const defaultThumbnail =
            'https://images.pexels.com/photos/18111570/pexels-photo-18111570/free-photo-of-dem-d-ng-ph-t-i-d-cu.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2';

        const projectsWithThumbnails = sampleProjects.map((project) => ({
            ...project,
            thumbnail: defaultThumbnail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }));

        setProjects(projectsWithThumbnails);
    }, []);

    // Lọc và sắp xếp projects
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

    const handleCreateProject = (name: string, slug: string) => {
        const defaultThumbnail =
            'https://images.pexels.com/photos/18111570/pexels-photo-18111570/free-photo-of-dem-d-ng-ph-t-i-d-cu.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2';

        const newProject: Project = {
            id: projects.length + 1,
            name,
            status: 'Draft',
            thumbnail: defaultThumbnail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        setProjects([...projects, newProject]);
    };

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
                        className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-gray-300' : ''
                            }`}
                    >
                        <FaThList />
                    </button>
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-300' : ''
                            }`}
                    >
                        <FaTh />
                    </button>
                </div>
            </div>

            {/* Danh sách Projects */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredProjects.map((project) => (
                        <div
                            key={project.id}
                            className="bg-white rounded-md overflow-hidden shadow-md relative hover:shadow-lg transition-shadow duration-300"
                        >
                            <a href={`/editor/${project.id}/${project.id}/edit`} className="block">
                                <img
                                    src={project.thumbnail}
                                    alt={project.name}
                                    className="w-full h-32 object-cover"
                                />
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{project.name}</h3>
                                    <p className="text-sm text-gray-600">{project.status}</p>
                                    <p className="text-sm text-gray-500">
                                        Ngày tạo: {new Date(project.createdAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Cập nhật: {new Date(project.updatedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </a>
                            {/* Nút hành động */}
                            <div className="absolute top-2 right-2">
                                <ActionMenu projectId={project.id} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                // Chế độ xem danh sách
                <div>
                    {filteredProjects.map((project) => (
                        <div
                            key={project.id}
                            className="flex items-center bg-white rounded-md shadow-md mb-4 hover:shadow-lg transition-shadow duration-300"
                        >
                            <a href={`/projects/${project.id}/edit`} className="flex items-center flex-1">
                                <img
                                    src={project.thumbnail}
                                    alt={project.name}
                                    className="w-24 h-24 object-cover rounded-l-md"
                                />
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold">{project.name}</h3>
                                    <p className="text-sm text-gray-600">{project.status}</p>
                                    <p className="text-sm text-gray-500">
                                        Ngày tạo: {new Date(project.createdAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Cập nhật: {new Date(project.updatedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </a>
                            {/* Nút hành động */}
                            <div className="relative mr-4">
                                <ActionMenu projectId={project.id} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal tạo Project mới */}
            <NewProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreate={handleCreateProject}
            />
        </div>
    );
}
