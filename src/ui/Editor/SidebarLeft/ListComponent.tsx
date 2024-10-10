import React, { useState, useMemo } from 'react';
import {
    FiFileText, FiSquare, FiImage, FiVideo, FiMusic, FiCheckSquare, FiRadio, FiList, FiMap, FiBarChart2, FiCode, FiMessageSquare, FiMinus, FiShare2, FiType, FiLayout
} from 'react-icons/fi';
import { LuShapes } from "react-icons/lu";
import { FaParagraph, FaHeading, FaTable } from 'react-icons/fa';
import { MdLineWeight } from 'react-icons/md';

type ComponentType = {
    type: string;
    subtype?: string;
    content: string;
    icon: React.ReactNode;
    width: number;
    height: number
};

type ListComponentProps = {
    addComponent: (component: ComponentType) => void;
};

const ListComponent: React.FC<ListComponentProps> = ({ addComponent }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const components: ComponentType[] = [
        { type: 'text', content: 'Text Component', icon: <FiFileText />, width: 3, height: 2 },
        { type: 'button', content: 'Button Component', icon: <FiSquare />, width: 3, height: 2 },
        { type: 'shape', content: 'Shape', icon: <LuShapes />, width: 3, height: 3 },
        { type: 'image', content: 'Insert Image', icon: <FiImage />, width: 4, height: 3 },
        // { type: 'video', content: 'Insert Video', icon: <FiVideo />, width: 4, height: 3 },
        // { type: 'audio', content: 'Insert Audio', icon: <FiMusic />, width: 4, height: 2 },
        // { type: 'checkbox', content: 'Checkbox', icon: <FiCheckSquare />, width: 1, height: 1 },
        // { type: 'radio', content: 'Radio Button', icon: <FiRadio />, width: 1, height: 1 },
        { type: 'dropdown', content: 'Dropdown', icon: <FiList />, width: 3, height: 2 },
        { type: 'text', content: 'Text', icon: <FiFileText />, width: 4, height: 2, },
        // { type: 'heading', subtype: 'h2', content: 'Heading 2', icon: <FaHeading />, width: 4, height: 2 },
        // { type: 'heading', subtype: 'h3', content: 'Heading 3', icon: <FaHeading />, width: 4, height: 2 },
        // { type: 'list', subtype: 'unordered', content: 'Unordered List', icon: <FiList />, width: 3, height: 2 },
        // { type: 'list', subtype: 'ordered', content: 'Ordered List', icon: <FiList />, width: 3, height: 2 },
        { type: 'table', content: 'Table', icon: <FaTable />, width: 5, height: 3 },
        { type: 'form', content: 'Form', icon: <FiLayout />, width: 5, height: 4 },
        // { type: 'map', content: 'Map', icon: <FiMap />, width: 5, height: 3 },
        // { type: 'chart', content: 'Chart', icon: <FiBarChart2 />, width: 5, height: 3 },
        { type: 'line', content: 'Line', icon: <MdLineWeight />, width: 3, height: 1 },
        // { type: 'code', content: 'Code Block', icon: <FiCode />, width: 5, height: 3 },
        // { type: 'blockquote', content: 'Blockquote', icon: <FiMessageSquare />, width: 4, height: 2 },
        // { type: 'horizontal-rule', content: 'Horizontal Rule', icon: <FiMinus />, width: 5, height: 1 },
        // { type: 'spacer', content: 'Spacer', icon: <FiMinus />, width: 5, height: 1 },
        { type: 'social-media', content: 'Social Media Icons', icon: <FiShare2 />, width: 4, height: 2 },
        // { type: 'embed', content: 'Embed', icon: <FiCode />, width: 5, height: 3 },
        // { type: 'icon', content: 'Icon', icon: <FiType />, width: 1, height: 1 },
        // Thêm nhiều component khác nếu cần
    ];

    const handleDragStart = (event: React.DragEvent<HTMLLIElement>, component: ComponentType) => {
        const { type, subtype, content, height, width } = component
        event.dataTransfer.setData('componentData', JSON.stringify({ droppedType: type, droppedSubtype: subtype, droppedContent: content, droppedSize: { height, width } }));
        event.dataTransfer.effectAllowed = 'move';
    };

    const filteredComponents = useMemo(() => {
        return components.filter(comp =>
            comp.content.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery]);

    return (
        <div className="flex flex-col h-full w-full">
            {/* Thanh tìm kiếm */}
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search components..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded"
                />
            </div>
            {/* Danh sách component với icon */}
            <div className="flex-grow overflow-y-auto" style={{ height: 'calc(100vh - 300px)' }}>
                <ul className="space-y-2">
                    {filteredComponents.map((comp, index) => (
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
