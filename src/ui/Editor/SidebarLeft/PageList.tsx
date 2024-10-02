// src/components/PageList.tsx
import React, { useState, useEffect, ChangeEvent } from 'react';
import { FiFile, FiTrash2 } from 'react-icons/fi'; // Dùng biểu tượng file và trash từ react-icons
import Tooltip from '@mui/material/Tooltip'; // Tooltip từ Material-UI

interface Page {
    id: number;
    title: string;
}

const mockPages: Page[] = [
    { id: 1, title: 'Trang 1' },
    { id: 2, title: 'Trang 2' },
    { id: 3, title: 'Trang 3' },
    { id: 4, title: 'Trang 4' },
    { id: 5, title: 'Trang 5' },
    { id: 6, title: 'Trang 6' },
    { id: 7, title: 'Trang số 7 với cái tên dài lắm nha, bạn muốn làm chi hả' },
    { id: 1, title: 'Trang 1' },
    { id: 2, title: 'Trang 2' },
    { id: 3, title: 'Trang 3' },
    { id: 4, title: 'Trang 4' },
    { id: 5, title: 'Trang 5' },
    { id: 6, title: 'Trang 6' },
    { id: 7, title: 'Trang số 7 với cái tên dài lắm nha, bạn muốn làm chi hả' },
    { id: 1, title: 'Trang 1' },
    { id: 2, title: 'Trang 2' },
    { id: 3, title: 'Trang 3' },
    { id: 4, title: 'Trang 4' },
    { id: 5, title: 'Trang 5' },
    { id: 6, title: 'Trang 6' },
    { id: 7, title: 'Trang số 7 với cái tên dài lắm nha, bạn muốn làm chi hả' },
    { id: 1, title: 'Trang 1' },
    { id: 2, title: 'Trang 2' },
    { id: 3, title: 'Trang 3' },
    { id: 4, title: 'Trang 4' },
    { id: 5, title: 'Trang 5' },
    { id: 6, title: 'Trang 6' },
    { id: 7, title: 'Trang số 7 với cái tên dài lắm nha, bạn muốn làm chi hả' },
];

const PageList: React.FC = () => {
    const [pages, setPages] = useState<Page[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>(''); // Trạng thái cho thanh tìm kiếm
    const [openDialog, setOpenDialog] = useState<boolean>(false); // Trạng thái mở/đóng Dialog
    const [pageToDelete, setPageToDelete] = useState<Page | null>(null); // Trang cần xóa

    // Sắp xếp mockPages theo thứ tự giảm dần khi component khởi tạo
    useEffect(() => {
        const sortedPages = [...mockPages].sort((a, b) => b.id - a.id);
        setPages(sortedPages);
    }, []);

    // Thêm trang mới vào đầu danh sách và sắp xếp giảm dần
    const addPage = () => {
        const newPage: Page = {
            id: Date.now(),
            title: `Trang ${pages.length + 1}`,
        };
        // Đưa trang mới vào đầu danh sách và sắp xếp giảm dần
        setPages([newPage, ...pages]);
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
            setPages(pages.filter((p) => p.id !== pageToDelete.id));
            setPageToDelete(null);
            setOpenDialog(false);
        }
    };

    // Hủy bỏ việc xóa trang
    const handleCancelDelete = () => {
        setPageToDelete(null);
        setOpenDialog(false);
    };

    // Lọc các trang dựa trên từ khóa tìm kiếm
    const filteredPages = pages.filter((page) =>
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

            <div className="flex-grow overflow-y-auto space-y-2" style={{ height: 'calc(100vh - 300px)' }}>
                <ul>
                    <div className="flex-1 overflow-hidden relative">
                        {filteredPages.map((page) => (
                            <Tooltip title={page.title} disableInteractive arrow key={page.id} leaveDelay={0} enterDelay={0} >
                                <li
                                    key={page.id}
                                    className="group flex items-center justify-between space-x-3 p-2 hover:bg-gray-300 rounded cursor-pointer"
                                >
                                    <div className="flex items-center space-x-3">
                                        <FiFile className="w-6 h-6 flex-shrink-0 text-gray-600 group-hover:text-gray-700" />

                                        <span
                                            className="text-sm font-medium group-hover:text-gray-700 truncate max-w-[125px]"
                                        >
                                            {page.title}
                                        </span>

                                    </div>
                                    {/* Nút xóa */}
                                    <button
                                        onClick={() => handleDeleteClick(page)}
                                        className="text-red-900 hover:text-red-600 focus:outline-none"
                                    >
                                        <FiTrash2 className="w-5 h-5" />
                                    </button>

                                </li>
                            </Tooltip>
                        ))}
                        {filteredPages.length === 0 && (
                            <li className="text-center text-gray-500 mt-4">
                                Không tìm thấy trang nào.
                            </li>
                        )}
                    </div>
                </ul>
            </div >

            <button
                onClick={addPage}
                className="mt-4 p-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
                + Tạo trang mới
            </button>

            {/* Hộp thoại xác nhận xóa */}
            {
                openDialog && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                        <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
                            <h2 className="text-xl font-semibold mb-4">Xác nhận xóa</h2>
                            <p className="mb-6">
                                Bạn có chắc chắn muốn xóa &quot;{pageToDelete?.title}&quot; không? Hành động này không thể hoàn tác.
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
                )
            }
        </div >
    );
};

export default PageList;
