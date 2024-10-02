'use client';

import { useState, useEffect } from 'react';
import {
    FaThList,
    FaTh,
    FaPlus,
    FaSearch,
    FaRegFileAlt,
    FaPuzzlePiece,
} from 'react-icons/fa';
import ActionMenu from './ActionMenu';
import NewComponentModal from './NewComponentModal';
import NewTemplateModal from './NewTemplateModal';
import EditItemModal from './EditItemModal';

interface Item {
    id: number;
    name: string;
    status: 'Published' | 'Draft';
    thumbnail: string;
    createdAt: string;
    updatedAt: string;
}

export default function StudioPage() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [components, setComponents] = useState<Item[]>([]);
    const [templates, setTemplates] = useState<Item[]>([]);
    const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'updatedAt'>('name');
    const [isComponentModalOpen, setIsComponentModalOpen] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'components' | 'templates'>('components');

    // Pagination states
    const itemsPerPage = 6; // Number of items per page
    const [currentPage, setCurrentPage] = useState(1);

    // Load mock data
    useEffect(() => {
        const fetchData = async () => {
            // Mock data for Components
            const sampleComponents = Array.from({ length: 30 }, (_, index) => ({
                id: index + 1,
                name: `Component ${index + 1}`,
                status: index % 2 === 0 ? 'Published' : 'Draft',
            }));

            // Mock data for Templates
            const sampleTemplates = Array.from({ length: 25 }, (_, index) => ({
                id: index + 1,
                name: `Template ${index + 1}`,
                status: index % 2 === 0 ? 'Published' : 'Draft',
            }));

            const defaultThumbnail = 'https://via.placeholder.com/150';

            const componentsWithThumbnails = sampleComponents.map((item) => ({
                ...item,
                thumbnail: defaultThumbnail,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }));

            const templatesWithThumbnails = sampleTemplates.map((item) => ({
                ...item,
                thumbnail: defaultThumbnail,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }));

            setComponents(componentsWithThumbnails);
            setTemplates(templatesWithThumbnails);
        };

        fetchData();
    }, []);

    // Common filter and sort function
    const getFilteredItems = (items: Item[]) => {
        return items
            .filter((item) =>
                item.name.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .sort((a, b) => {
                if (sortBy === 'name') {
                    return a.name.localeCompare(b.name);
                }
                return new Date(b[sortBy]).getTime() - new Date(a[sortBy]).getTime();
            });
    };

    const filteredComponents = getFilteredItems(components);
    const filteredTemplates = getFilteredItems(templates);

    // Pagination logic
    const totalItems = activeTab === 'components' ? filteredComponents.length : filteredTemplates.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const displayedItems = (activeTab === 'components' ? filteredComponents : filteredTemplates).slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
        // Scroll to top of the list when page changes
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCreateComponent = (name: string) => {
        const defaultThumbnail = 'https://via.placeholder.com/150';

        const newComponent: Item = {
            id: components.length + 1,
            name,
            status: 'Draft',
            thumbnail: defaultThumbnail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        setComponents([newComponent, ...components]);
        setIsComponentModalOpen(false);
    };

    const handleCreateTemplate = (name: string) => {
        const defaultThumbnail = 'https://via.placeholder.com/150';

        const newTemplate: Item = {
            id: templates.length + 1,
            name,
            status: 'Draft',
            thumbnail: defaultThumbnail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        setTemplates([newTemplate, ...templates]);
        setIsTemplateModalOpen(false);
    };

    // Reset page number when activeTab changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery, sortBy]);


    // Thêm hàm xử lý xóa
    const handleDeleteItem = (id: number, type: string) => {
        if (type === 'component') {
            setComponents(components.filter((item) => item.id !== id));
        } else if (type === 'template') {
            setTemplates(templates.filter((item) => item.id !== id));
        }
    };

    // State cho modal chỉnh sửa
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<{ id: number; type: string; name: string } | null>(null);

    // Hàm xử lý khi chọn Edit
    const handleEditItem = (id: number, type: string) => {
        const item = (type === 'component' ? components : templates).find((item) => item.id === id);
        if (item) {
            setEditingItem({ id, type, name: item.name });
            setIsEditModalOpen(true);
        }
    };

    // Hàm lưu thay đổi tên
    const handleSaveItem = (newName: string) => {
        if (editingItem) {
            if (editingItem.type === 'component') {
                setComponents(
                    components.map((item) =>
                        item.id === editingItem.id ? { ...item, name: newName } : item
                    )
                );
            } else if (editingItem.type === 'template') {
                setTemplates(
                    templates.map((item) =>
                        item.id === editingItem.id ? { ...item, name: newName } : item
                    )
                );
            }
            setEditingItem(null);
        }
    };


    return (
        <div className="p-4">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4">
                <h2 className="text-2xl font-bold mb-4 md:mb-0">Studio</h2>
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2">
                    {/* Search */}
                    <div className="relative mb-2 sm:mb-0">
                        <input
                            type="text"
                            placeholder="Search"
                            className="pl-10 pr-4 py-2 border rounded-md bg-gray-200 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-3 text-gray-600" />
                    </div>

                    {/* Sort */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="py-2 px-3 bg-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="name">Sort by Name</option>
                        <option value="createdAt">Sort by Created Date</option>
                        <option value="updatedAt">Sort by Updated Date</option>
                    </select>

                    {/* View mode */}
                    <div className="flex space-x-2 mt-2 sm:mt-0">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-gray-300' : ''
                                } hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        >
                            <FaThList />
                        </button>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-300' : ''
                                } hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        >
                            <FaTh />
                        </button>
                    </div>

                    {/* New buttons */}
                    <div className="flex space-x-2 mt-2 sm:mt-0">
                        {activeTab === 'components' ? (
                            <button
                                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                onClick={() => setIsComponentModalOpen(true)}
                            >
                                <FaPuzzlePiece className="mr-2" />
                                New Component
                            </button>
                        ) : (
                            <button
                                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                                onClick={() => setIsTemplateModalOpen(true)}
                            >
                                <FaRegFileAlt className="mr-2" />
                                New Template
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-4 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('components')}
                        className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'components'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Components
                    </button>
                    <button
                        onClick={() => setActiveTab('templates')}
                        className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'templates'
                            ? 'border-green-500 text-green-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Templates
                    </button>
                </nav>
            </div>

            {/* Content */}
            <div>
                {displayedItems.length === 0 ? (
                    <p className="text-gray-600">No items found.</p>
                ) : viewMode === 'grid' ? (
                    <div>
                        <div
                            className={`grid gap-4 ${displayedItems.length >= 3
                                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                                : displayedItems.length === 2
                                    ? 'grid-cols-1 sm:grid-cols-2'
                                    : 'grid-cols-1'
                                }`}
                            style={{ minHeight: '500px' }} // Set a minimum height to prevent jumping
                        >
                            {displayedItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-md overflow-hidden shadow-md relative hover:shadow-lg transition-shadow duration-300"
                                >
                                    <a
                                        href={`/studio/${activeTab}/${item.id}/edit`}
                                        className="block"
                                    >
                                        <img
                                            src={item.thumbnail}
                                            alt={item.name}
                                            className="w-full h-32 object-cover"
                                        />
                                        <div className="p-4">
                                            <h3 className="text-lg font-semibold">{item.name}</h3>
                                            <p className="text-sm text-gray-600">{item.status}</p>
                                            <p className="text-sm text-gray-500">
                                                Created: {new Date(item.createdAt).toLocaleDateString()}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Updated: {new Date(item.updatedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </a>
                                    {/* Action Menu */}
                                    <div className="absolute top-2 right-2">
                                        <ActionMenu
                                            itemId={item.id}
                                            itemType={activeTab === 'components' ? 'component' : 'template'}
                                            itemName={item.name}
                                            onEdit={handleEditItem}
                                            onDelete={handleDeleteItem}
                                        />

                                    </div>
                                </div>
                            ))}
                        </div>
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center mt-4">
                                {Array.from({ length: totalPages }, (_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handlePageChange(index + 1)}
                                        className={`mx-1 px-3 py-1 rounded-md ${currentPage === index + 1
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200'
                                            }`}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        {displayedItems.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center bg-white rounded-md shadow-md mb-4 hover:shadow-lg transition-shadow duration-300"
                            >
                                <a
                                    href={`/studio/${activeTab}/${item.id}/edit`}
                                    className="flex items-center flex-1"
                                >
                                    <img
                                        src={item.thumbnail}
                                        alt={item.name}
                                        className="w-24 h-24 object-cover rounded-l-md"
                                    />
                                    <div className="p-4">
                                        <h3 className="text-lg font-semibold">{item.name}</h3>
                                        <p className="text-sm text-gray-600">{item.status}</p>
                                        <p className="text-sm text-gray-500">
                                            Created: {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Updated: {new Date(item.updatedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </a>
                                {/* Action Menu */}
                                <div className="relative mr-4">
                                    <ActionMenu
                                        itemId={item.id}
                                        itemType={activeTab === 'components' ? 'component' : 'template'} itemName={''} />
                                </div>
                            </div>
                        ))}
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center mt-4">
                                {Array.from({ length: totalPages }, (_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handlePageChange(index + 1)}
                                        className={`mx-1 px-3 py-1 rounded-md ${currentPage === index + 1
                                            ? activeTab === 'components'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-green-600 text-white'
                                            : 'bg-gray-200'
                                            }`}
                                    >
                                        {index + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            <NewComponentModal
                isOpen={isComponentModalOpen}
                onClose={() => setIsComponentModalOpen(false)}
                onCreate={handleCreateComponent}
            />

            <NewTemplateModal
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                onCreate={handleCreateTemplate}
            />

            {editingItem && (
                <EditItemModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={handleSaveItem}
                    currentName={editingItem.name}
                />
            )}


        </div>

    );
}
