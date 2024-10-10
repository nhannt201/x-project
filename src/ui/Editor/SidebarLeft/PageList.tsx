import React, { useState, useEffect, useRef, ChangeEvent, useTransition } from 'react';
import { FiFile, FiMoreVertical } from 'react-icons/fi';
import { Page } from '@/types/page';
import filter from 'lodash/filter';
import { useParams, useRouter } from 'next/navigation';
import { createPageAction, deletePageAction, duplicatePageAction } from '@/app/actions/pageActions';
import { deleteAndGetNextItem } from '@/utils/commonUltils';

function PageList({ data = [], pageDefault }: { data: Page[], pageDefault: Page }) {
    const router = useRouter();
    const { projectId, pageId } = useParams<{ projectId: string, pageId: string }>();
    const [isPending, startTransition] = useTransition();
    const [pages, setPages] = useState<Page[]>(data || []);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [openDialog, setOpenDialog] = useState<boolean>(false);
    const [pageToDelete, setPageToDelete] = useState<Page | null>(null);
    const [openActionMenuPageId, setOpenActionMenuPageId] = useState<string | null>(null);
    const [actionMenuPosition, setActionMenuPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const [openNewPageDialog, setOpenNewPageDialog] = useState<boolean>(false);
    const [newPageName, setNewPageName] = useState<string>('');
    const [pageToDuplicate, setPageToDuplicate] = useState<Page | null>(null);

    useEffect(() => {
        setPages(data)
    }, [data]);

    const actionMenuRef = useRef<HTMLDivElement | null>(null);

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

    const addPage = () => {
        setNewPageName('New Page');
        setOpenNewPageDialog(true);
    };

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const handleDeleteClick = (page: Page) => {
        setPageToDelete(page);
        setOpenDialog(true);
    };


    const handleConfirmDelete = async () => {
        if (pageToDelete) {
            await deletePageAction({ projectId, pageId: pageToDelete.documentId })
            const { nextId } = deleteAndGetNextItem(pages, pageToDelete.documentId)
            router.push(`/projects/${projectId}/${nextId}/edit`)
            setPageToDelete(null);
            setOpenDialog(false);
            startTransition(() => {
                router.refresh()
            })
        }
    };

    const handleCancelDelete = () => {
        setPageToDelete(null);
        setOpenDialog(false);
    };

    const handleDuplicatePage = (page: Page) => {
        setPageToDuplicate(page);
        setNewPageName(page.title + ' Copy');
        setOpenNewPageDialog(true);
    };

    // Xác nhận tạo trang mới hoặc nhân bản trang
    const handleConfirmNewPage = async () => {
        if (newPageName.trim() === '') {
            alert('Vui lòng nhập tên trang.');
            return;
        }
        if (pageToDuplicate) {
            const newPage = await duplicatePageAction({ title: newPageName, projectId, pageId: pageToDuplicate.documentId })
            setPages([newPage.data, ...pages]);
            setPageToDuplicate(null);
        } else {
            const newPage = await createPageAction({ projectId, title: newPageName });
            setPages([newPage.data, ...pages]);

        }
        setNewPageName('');
        setOpenNewPageDialog(false);
        startTransition(() => {
            router.refresh();
        });
    };

    // Lọc các trang dựa trên từ khóa tìm kiếm
    const filteredPages = filter(pages, (page) =>
        page.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const isPageDefaultToDelete = openActionMenuPageId === pageDefault?.documentId

    return (
        <div className="flex flex-col h-full w-full transition-opacity duration-500 opacity-100">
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
                                    router.push(`/projects/${projectId}/${page.documentId}/edit`);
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
                                        if (openActionMenuPageId === page.documentId) {
                                            setOpenActionMenuPageId(null);
                                        } else {
                                            setOpenActionMenuPageId(page.documentId);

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
                disabled={isPending}
                className="mt-4 p-2 text-white rounded bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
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
                                    const page = pages.find((p) => p.documentId === openActionMenuPageId);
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
                                    const page = pages.find((p) => p.documentId === openActionMenuPageId);
                                    if (page) {
                                        handleDeleteClick(page);
                                    }
                                    setOpenActionMenuPageId(null);
                                }}
                                disabled={isPageDefaultToDelete}
                                title={isPageDefaultToDelete ? "You cannot delete page default!" : ""}
                                className={`block px-4 py-2 text-sm text-red-700 w-full text-left
                                    hover:bg-gray-100
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    disabled:hover:bg-transparent`}                            >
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
