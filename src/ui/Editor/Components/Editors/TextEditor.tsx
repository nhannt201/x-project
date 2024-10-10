// src/components/editors/TextEditor.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type TextEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const TextEditor: React.FC<TextEditorProps> = ({ component, editComponent }) => {
    const toggleStyle = (style: string) => {
        const currentStyles = component.textStyles || [];
        if (currentStyles.includes(style)) {
            editComponent({ textStyles: currentStyles.filter(s => s !== style) });
        } else {
            editComponent({ textStyles: [...currentStyles, style] });
        }
    };

    return (
        <div>
            {/* Chọn kiểu Text */}
            <div className="mb-2">
                <label className="block text-sm">Text Type:</label>
                <select
                    name="textType"
                    value={component.textType || 'paragraph'}
                    onChange={(e) => {
                        editComponent({ textType: e.target.value });
                    }}
                    className="border p-1 w-full"
                >
                    <option value="paragraph">Paragraph</option>
                    <option value="heading">Heading</option>
                </select>
            </div>
            {/* Nội dung */}
            <div className="mb-2">
                <label className="block text-sm">Content:</label>
                {component.textType === 'paragraph' ? (
                    <textarea
                        name="content"
                        value={component.content || ''}
                        onChange={(e) => {
                            editComponent({ content: e.target.value });
                        }}
                        className="border p-1 w-full resize-none"
                        rows={5}
                    />
                ) : (
                    <input
                        type="text"
                        name="content"
                        value={component.content || ''}
                        onChange={(e) => {
                            editComponent({ content: e.target.value });
                        }}
                        className="border p-1 w-full"
                    />
                )}
            </div>
            {/* Nếu là Heading, chọn Heading Level */}
            {component.textType === 'heading' && (
                <div className="mb-2">
                    <label className="block text-sm">Heading Level:</label>
                    <select
                        name="headingLevel"
                        value={component.headingLevel || 'h1'}
                        onChange={(e) => {
                            editComponent({ headingLevel: e.target.value });
                        }}
                        className="border p-1 w-full"
                    >
                        <option value="h1">H1</option>
                        <option value="h2">H2</option>
                        <option value="h3">H3</option>
                        <option value="h4">H4</option>
                        <option value="h5">H5</option>
                        <option value="h6">H6</option>
                    </select>
                </div>
            )}
            {/* Kích thước font (chỉ cho Paragraph) */}
            {component.textType === 'paragraph' && (
                <div className="mb-2">
                    <label className="block text-sm">Font Size (px):</label>
                    <input
                        type="number"
                        name="fontSize"
                        value={component.fontSize || ''}
                        onChange={(e) => {
                            const value = parseInt(e.target.value) || '';
                            editComponent({ fontSize: value });
                        }}
                        className="border p-1 w-full"
                    />
                </div>
            )}
            {/* Kiểu chữ */}
            <div className="mb-2">
                <label className="block text-sm">Text Styles:</label>
                <div className="mt-1">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            className={`px-2 py-1 border rounded ${component.textStyles?.includes('bold') ? 'bg-gray-300' : ''}`}
                            onClick={() => toggleStyle('bold')}
                        >
                            Bold
                        </button>
                        <button
                            type="button"
                            className={`px-2 py-1 border rounded ${component.textStyles?.includes('italic') ? 'bg-gray-300' : ''}`}
                            onClick={() => toggleStyle('italic')}
                        >
                            Italic
                        </button>
                        <button
                            type="button"
                            className={`px-2 py-1 border rounded ${component.textStyles?.includes('underline') ? 'bg-gray-300' : ''}`}
                            onClick={() => toggleStyle('underline')}
                        >
                            Underline
                        </button>
                        <button
                            type="button"
                            className={`px-2 py-1 border rounded ${component.textStyles?.includes('line-through') ? 'bg-gray-300' : ''}`}
                            onClick={() => toggleStyle('line-through')}
                        >
                            Strikethrough
                        </button>
                    </div>
                </div>
            </div>
            {/* Màu chữ */}
            <div className="mb-2">
                <label className="block text-sm">Text Color:</label>
                <input
                    type="color"
                    name="textColor"
                    value={component.textColor || '#000000'}
                    onChange={(e) => {
                        editComponent({ textColor: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            {/* Màu nền */}
            <div className="mb-2">
                <label className="block text-sm">Background Color:</label>
                <input
                    type="color"
                    name="backgroundColor"
                    value={component.backgroundColor || '#ffffff'}
                    onChange={(e) => {
                        editComponent({ backgroundColor: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
        </div>
    );
};

export default TextEditor;
