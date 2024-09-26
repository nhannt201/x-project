// src/components/Toolbar.tsx
import React from 'react';
import { FiFileText, FiSquare } from 'react-icons/fi'; // Biểu tượng từ react-icons

type ComponentType = {
    type: string;
    content: string;
    icon: React.ReactNode;
};

type ListComponentProps = {
    addComponent: (component: ComponentType) => void;
};

const ListComponent: React.FC<ListComponentProps> = ({ addComponent }) => {
    const components: ComponentType[] = [
        { type: 'text', content: 'Text Component', icon: <FiFileText /> },
        { type: 'button', content: 'Button Component', icon: <FiSquare /> },
        // Thêm các component khác nếu cần
    ];

    const handleDragStart = (event: React.DragEvent<HTMLLIElement>, component: ComponentType) => {
        event.dataTransfer.setData('componentType', component.type);
        event.dataTransfer.setData('componentContent', component.content);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="flex flex-col h-full w-full">
            <h2 className="text-lg font-semibold mb-4">Toolbar</h2>

            {/* Danh sách component với icon */}
            <div className="flex-grow overflow-y-auto">
                <ul className="space-y-2">
                    {components.map((comp, index) => (
                        <li
                            key={index}
                            draggable
                            onDragStart={(e) => handleDragStart(e, comp)}
                            className="group flex items-center justify-between p-2 bg-gray-100 hover:bg-gray-300 rounded cursor-grab transition-all duration-200 ease-in-out w-full"
                        >
                            <div className="flex items-center space-x-3">
                                {/* Hiển thị icon */}
                                <div className="w-6 h-6 text-gray-500 group-hover:text-blue-600">
                                    {comp.icon}
                                </div>
                                {/* Nội dung component */}
                                <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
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
