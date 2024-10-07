import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { FiFile, FiMoreVertical } from 'react-icons/fi';
import { Page } from '@/types/page';
import filter from 'lodash/filter';
import { useParams, useRouter } from 'next/navigation';

function PageList({ data = [] }: { data: Page[] }) {
    const { projectId, pageId } = useParams<{ projectId: string, pageId: string }>();
    const router = useRouter();

    const [pages, setPages] = useState<Page[]>(data || []);
    const [searchTerm, setSearchTerm] = useState<string>(''); // Trạng thái cho thanh tìm kiếm
    const [openDialog, setOpenDialog] = useState<boolean>(false); // Trạng thái mở/đóng Dialog
    const [pageToDelete, setPageToDelete] = useState<Page | null>(null); // Trang cần xóa
    const [openActionMenuPageId, setOpenActionMenuPageId] = useState<number | null>(null); // Trang đang mở Action Menu
    const [actionMenuPosition, setActionMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 }); // Vị trí của Action Menu
    const [openNewPageDialog, setOpenNewPageDialog] = useState<boolean>(false); // Trạng thái mở/đóng Dialog tạo trang mới
    const [newPageName, setNewPageName] = useState<string>(''); // Tên trang mới
    const [pageToDuplicate, setPageToDuplicate] = useState<Page | null>(null); // Trang cần nhân bản

    const actionMenuRef = useRef<HTMLDivElement | null>(null);

    // Thêm sự kiện để đóng Action Menu khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                actionMenuRef.current &&
                !actionMenuRef.current.contains(event.target as Node)
            ) {
                setOpenActionMenuPageId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Thêm trang mới
    const addPage = () => {
        setNewPageName('');
        setOpenNewPageDialog(true);
    };

    // Xử lý thay đổi trong thanh tìm kiếm
    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    // Mở Dialog xác nhận xóa
    const handleDeleteClick = (page: Page) => {
        setPageToDelete(page);
        setOpenDialog(true);
    };

    // Xác nhận xóa trang
    const handleConfirmDelete = () => {
        if (pageToDelete) {
            setPages(filter(pages, (p) => p.id !== pageToDelete.id));
            setPageToDelete(null);
            setOpenDialog(false);
        }
    };

    // Hủy bỏ việc xóa trang
    const handleCancelDelete = () => {
        setPageToDelete(null);
        setOpenDialog(false);
    };

    // Xử lý nhân bản trang
    const handleDuplicatePage = (page: Page) => {
        setPageToDuplicate(page);
        setNewPageName(page.title + ' Copy');
        setOpenNewPageDialog(true);
    };

    // Xác nhận tạo trang mới hoặc nhân bản trang
    const handleConfirmNewPage = () => {
        if (newPageName.trim() === '') {
            alert('Vui lòng nhập tên trang.');
            return;
        }
        if (pageToDuplicate) {
            // Nhân bản trang
            const newPage: Page = {
                ...pageToDuplicate,
                id: Date.now(),
                title: newPageName,
                documentId: generateNewDocumentId(),
            };
            setPages([newPage, ...pages]);
            setPageToDuplicate(null);
        } else {
            // Tạo trang mới
            const newPage: Page = {
                id: Date.now(),
                title: newPageName,
                documentId: generateNewDocumentId(),
            };
            setPages([newPage, ...pages]);
        }
        setNewPageName('');
        setOpenNewPageDialog(false);
    };

    // Tạo documentId mới
    const generateNewDocumentId = () => {
        return Date.now().toString();
    };

    // Lọc các trang dựa trên từ khóa tìm kiếm
    const filteredPages = filter(pages, (page) =>
        page.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full w-full transition-opacity duration-500 opacity-100">
            {/* Thanh tìm kiếm */}
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Tìm kiếm trang..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div
                className="flex-grow overflow-y-auto space-y-2"
                style={{ height: 'calc(100vh - 300px)' }}
            >
                <ul>
                    <div className="flex-1 relative">
                        {filteredPages.map((page) => (
                            <li
                                key={page.id}
                                className={`group flex items-center justify-between space-x-3 p-2 hover:bg-gray-300 rounded cursor-pointer relative ${page.documentId === pageId ? 'bg-gray-200' : ''}`}
                                onClick={() => {
                                    router.push(`/editor/${projectId}/${page.documentId}`);
                                }}
                            >
                                <div className="flex items-center space-x-3">
                                    <FiFile className="w-6 h-6 flex-shrink-0 text-gray-600 group-hover:text-gray-700" />

                                    <span className="text-sm font-medium group-hover:text-gray-700 truncate max-w-[125px]">
                                        {page.title}
                                    </span>
                                </div>
                                {/* Nút mở Action Menu */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (openActionMenuPageId === page.id) {
                                            setOpenActionMenuPageId(null);
                                        } else {
                                            setOpenActionMenuPageId(page.id);

                                            // Lấy vị trí của nút
                                            const buttonRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                            setActionMenuPosition({
                                                top: buttonRect.top,
                                                left: buttonRect.right + 5, // Cách nút một chút
                                            });
                                        }
                                    }}
                                    className="text-gray-600 hover:text-gray-800 focus:outline-none"
                                >
                                    <FiMoreVertical className="w-5 h-5" />
                                </button>
                            </li>
                        ))}
                        {filteredPages.length === 0 && (
                            <li className="text-center text-gray-500 mt-4">
                                Không tìm thấy trang nào.
                            </li>
                        )}
                    </div>
                </ul>
            </div>

            <button
                onClick={addPage}
                className="mt-4 p-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
                + Tạo trang mới
            </button>

            {/* Action Menu */}
            {openActionMenuPageId !== null && (
                <div
                    ref={actionMenuRef}
                    className="fixed z-50 w-32 bg-white border border-gray-300 rounded shadow-lg"
                    style={{ top: actionMenuPosition.top, left: actionMenuPosition.left }}
                >
                    <ul className="py-1">
                        <li>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const page = pages.find((p) => p.id === openActionMenuPageId);
                                    if (page) {
                                        handleDuplicatePage(page);
                                    }
                                    setOpenActionMenuPageId(null);
                                }}
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                            >
                                Nhân bản
                            </button>
                        </li>
                        <li>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const page = pages.find((p) => p.id === openActionMenuPageId);
                                    if (page) {
                                        handleDeleteClick(page);
                                    }
                                    setOpenActionMenuPageId(null);
                                }}
                                className="block px-4 py-2 text-sm text-red-700 hover:bg-gray-100 w-full text-left"
                            >
                                Xóa
                            </button>
                        </li>
                    </ul>
                </div>
            )}

            {/* Hộp thoại xác nhận xóa */}
            {openDialog && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
                        <h2 className="text-xl font-semibold mb-4">Xác nhận xóa</h2>
                        <p className="mb-6">
                            Bạn có chắc chắn muốn xóa &quot;{pageToDelete?.title}&quot; không? Hành động này
                            không thể hoàn tác.
                        </p>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={handleCancelDelete}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hộp thoại tạo trang mới hoặc nhân bản trang */}
            {openNewPageDialog && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
                        <h2 className="text-xl font-semibold mb-4">
                            {pageToDuplicate ? 'Nhân bản trang' : 'Tạo trang mới'}
                        </h2>
                        <div className="mb-4">
                            <label htmlFor="pageName" className="block text-sm font-medium text-gray-700">
                                Tên trang
                            </label>
                            <input
                                type="text"
                                id="pageName"
                                value={newPageName}
                                onChange={(e) => setNewPageName(e.target.value)}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex justify-end space-x-4">
                            <button
                                onClick={() => {
                                    setOpenNewPageDialog(false);
                                    setPageToDuplicate(null);
                                    setNewPageName('');
                                }}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleConfirmNewPage}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                {pageToDuplicate ? 'Nhân bản' : 'Tạo'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PageList;
