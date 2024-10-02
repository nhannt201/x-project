// src/components/Toolbar.tsx
import React from 'react';
import { FiFileText, FiSquare } from 'react-icons/fi'; // Biểu tượng từ react-icons

type ComponentType = {
    type: string;
    content: string;
    icon: React.ReactNode;
    width: number;
    height: number
};

type ListComponentProps = {
    addComponent: (component: ComponentType) => void;
};

const ListComponent: React.FC<ListComponentProps> = ({ addComponent }) => {
    const components: ComponentType[] = [
        { type: 'text', content: 'Text Component', icon: <FiFileText />, width: 3, height: 2 },
        { type: 'button', content: 'Button Component', icon: <FiSquare />, width: 3, height: 2 },
        // Thêm các component khác nếu cần
    ];

    const handleDragStart = (event: React.DragEvent<HTMLLIElement>, component: ComponentType) => {
        const { type, content, height, width } = component
        event.dataTransfer.setData('componentData', JSON.stringify({ droppedType: type, droppedContent: content, droppedSize: { height, width } }));
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="flex flex-col h-full w-full">

            {/* Danh sách component với icon */}
            <div className="flex-grow overflow-y-auto">
                <ul className="space-y-2">
                    {components.map((comp, index) => (
                        <li
                            key={index}
                            draggable
                            onDragStart={(e) => handleDragStart(e, comp)}
                            className="group flex items-center p-2 bg-gray-200 hover:bg-gray-300 rounded cursor-grab transition-colors duration-200 ease-in-out w-full"
                        >
                            <div className="flex items-center space-x-3 w-full">
                                {/* Hiển thị icon */}
                                <div className="flex items-center justify-center w-6 h-6 text-gray-600 group-hover:text-gray-800 flex-shrink-0">
                                    {comp.icon}
                                </div>
                                {/* Nội dung component */}
                                <span
                                    className="flex-1 text-sm font-medium text-gray-700 group-hover:text-gray-900 truncate"
                                    title={comp.content}
                                >
                                    {comp.content}
                                </span>
                            </div>
                        </li>

                    ))}
                </ul>
            </div>
        </div>
    );
};

export default ListComponent;
