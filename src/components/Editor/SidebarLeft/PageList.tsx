// src/components/PageList.tsx
import React, { useState, useEffect } from 'react';
import { FiFile } from 'react-icons/fi'; // Dùng biểu tượng file từ react-icons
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
];

type PageListProps = {
    isCollapsed: boolean
}

const PageList: React.FC<PageListProps> = ({ isCollapsed = false }) => {
    const [pages, setPages] = useState<Page[]>([]);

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

    return (
        <div className={`flex flex-col h-full w-full transition-opacity duration-500 ${!isCollapsed ? 'opacity-100' : 'opacity-0'
            }`}>

            <div className="flex-grow overflow-y-auto space-y-2" style={{ height: 'calc(100vh - 250px)' }}>
                <ul>
                    <div className="flex-1 overflow-y-auto  relative">
                        {pages.map((page) => (
                            <li
                                key={page.id}
                                className="group flex items-center space-x-3 p-2 hover:bg-gray-300 rounded cursor-pointer"
                            >
                                <FiFile className="w-6 h-6 flex-shrink-0 text-gray-600 group-hover:text-gray-700" />
                                <Tooltip title={page.title} disableInteractive>
                                    <span
                                        className="text-sm font-medium group-hover:text-gray-700 truncate"
                                        style={{
                                            maxWidth: '280px', // Đặt chiều rộng tối đa
                                            display: 'inline-block',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {page.title}
                                    </span>
                                </Tooltip>
                            </li>
                        ))}
                    </div>
                </ul>
            </div>
            {!isCollapsed && <button
                onClick={addPage}
                className="mt-4 p-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
                + Tạo trang mới
            </button>}
        </div>
    );
};

export default PageList;
