// components/Header.tsx

import React, { FC } from 'react';

export type DeviceSize = 'mobile' | 'tablet' | 'desktop';

interface HeaderProps {
    showPreview: boolean;
    handlePreview: () => void;
    handleEdit: () => void;
    setDeviceSize: (size: DeviceSize) => void;
    selectedSize: DeviceSize;
}

const Header: FC<HeaderProps> = ({
    showPreview,
    handlePreview,
    handleEdit,
    setDeviceSize,
    selectedSize,
}) => {
    const handleSizeChange = (size: DeviceSize) => {
        setDeviceSize(size);
    };

    return (
        <header className="flex justify-between items-center bg-gray-900 text-white p-4">
            {/* Tiêu đề nằm ở bên trái */}
            <a href="/"> <h1 className="text-xl font-bold">X Builder</h1></a>

            {/* Các nút nằm ở bên phải */}
            <div className="flex items-center space-x-2">
                {!showPreview ? (
                    <button
                        onClick={handlePreview}
                        className="p-2 bg-gray-600 text-white rounded hover:bg-gray-500 focus:outline-none transition duration-300"
                    >
                        Preview
                    </button>
                ) : (
                    <>

                        {/* Các nút lựa chọn kích thước thiết bị */}
                        <button
                            onClick={() => handleSizeChange('mobile')}
                            className={`p-2 rounded ${selectedSize === 'mobile'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-600 text-white hover:bg-gray-500'
                                } transition duration-300`}
                        >
                            Mobile
                        </button>
                        <button
                            onClick={() => handleSizeChange('tablet')}
                            className={`p-2 rounded ${selectedSize === 'tablet'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-600 text-white hover:bg-gray-500'
                                } transition duration-300`}
                        >
                            Tablet
                        </button>
                        <button
                            onClick={() => handleSizeChange('desktop')}
                            className={`p-2 rounded ${selectedSize === 'desktop'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-600 text-white hover:bg-gray-500'
                                } transition duration-300`}
                        >
                            Desktop
                        </button>

                        {/* Edit*/}

                        <button
                            onClick={handleEdit}
                            className="p-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 focus:outline-none transition duration-300"
                        >
                            Edit
                        </button>

                    </>
                )}
            </div>
        </header>
    );
};

export default Header;
