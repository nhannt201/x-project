// src/components/editors/ImageEditor.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";

type ImageEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const ImageEditor: React.FC<ImageEditorProps> = ({ component, editComponent }) => {
    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">Image URL:</label>
                <input
                    type="text"
                    name="src"
                    value={component.src || ''}
                    onChange={(e) => {
                        editComponent({ src: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            <div className="mb-2">
                <label className="block text-sm">Object Fit:</label>
                <select
                    name="objectFit"
                    value={component.objectFit || 'cover'}
                    onChange={(e) => {
                        editComponent({ objectFit: e.target.value });
                    }}
                    className="border p-1 w-full"
                >
                    <option value="fill">Fill</option>
                    <option value="contain">Contain</option>
                    <option value="cover">Cover</option>
                    <option value="none">None</option>
                    <option value="scale-down">Scale Down</option>
                </select>
            </div>
            <div className="mb-2">
                <label className="block text-sm">Width (px):</label>
                <input
                    type="number"
                    name="width"
                    value={component.customWidth || ''}
                    onChange={(e) => {
                        const value = parseInt(e.target.value) || '';
                        editComponent({ customWidth: value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            <div className="mb-2">
                <label className="block text-sm">Height (px):</label>
                <input
                    type="number"
                    name="height"
                    value={component.customHeight || ''}
                    onChange={(e) => {
                        const value = parseInt(e.target.value) || '';
                        editComponent({ customHeight: value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
        </div>
    );
};

export default ImageEditor;
