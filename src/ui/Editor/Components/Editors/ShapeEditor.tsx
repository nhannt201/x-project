// src/components/editors/ShapeEditor.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type ShapeEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const ShapeEditor: React.FC<ShapeEditorProps> = ({ component, editComponent }) => {
    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">Shape Type:</label>
                <select
                    name="shapeType"
                    value={component.shapeType || 'rectangle'}
                    onChange={(e) => {
                        editComponent({ shapeType: e.target.value });
                    }}
                    className="border p-1 w-full"
                >
                    <option value="rectangle">Rectangle</option>
                    <option value="square">Square</option>
                    <option value="circle">Circle</option>
                </select>
            </div>
            <div className="mb-2">
                <label className="block text-sm">Background Color:</label>
                <input
                    type="color"
                    name="backgroundColor"
                    value={component.backgroundColor || '#000000'}
                    onChange={(e) => {
                        editComponent({ backgroundColor: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            {component.shapeType !== 'circle' && (
                <div className="mb-2">
                    <label className="block text-sm">Border Radius (px):</label>
                    <input
                        type="number"
                        name="borderRadius"
                        value={component.borderRadius || 0}
                        onChange={(e) => {
                            const value = parseInt(e.target.value) || 0;
                            editComponent({ borderRadius: value });
                        }}
                        className="border p-1 w-full"
                    />
                </div>
            )}
            <div className="mb-2">
                <label className="block text-sm">Width (px):</label>
                <input
                    type="number"
                    name="customWidth"
                    value={component.customWidth || 100}
                    onChange={(e) => {
                        const value = parseInt(e.target.value) || 100;
                        editComponent({ customWidth: value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            <div className="mb-2">
                <label className="block text-sm">Height (px):</label>
                <input
                    type="number"
                    name="customHeight"
                    value={component.customHeight || 100}
                    onChange={(e) => {
                        const value = parseInt(e.target.value) || 100;
                        editComponent({ customHeight: value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
        </div>
    );
};

export default ShapeEditor;
