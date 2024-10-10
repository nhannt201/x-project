// src/components/editors/LineEditor.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";

type LineEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const LineEditor: React.FC<LineEditorProps> = ({ component, editComponent }) => {
    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">Line Style:</label>
                <select
                    name="lineStyle"
                    value={component.subtype || 'solid'}
                    onChange={(e) => {
                        editComponent({ subtype: e.target.value });
                    }}
                    className="border p-1 w-full"
                >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                    <option value="dotted">Dotted</option>
                </select>
            </div>
            <div className="mb-2">
                <label className="block text-sm">Line Color:</label>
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
            <div className="mb-2">
                <label className="block text-sm">Line Thickness (px):</label>
                <input
                    type="number"
                    name="lineThickness"
                    value={component.lineThickness || 2}
                    onChange={(e) => {
                        const value = parseInt(e.target.value) || 2;
                        editComponent({ lineThickness: value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
        </div>
    );
};

export default LineEditor;
