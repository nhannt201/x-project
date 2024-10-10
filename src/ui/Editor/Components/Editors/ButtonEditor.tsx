// src/components/editors/ButtonEditor.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";

type ButtonEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const ButtonEditor: React.FC<ButtonEditorProps> = ({ component, editComponent }) => {
    return (
        <div>
            {/* Edit Button Content */}
            <div className="mb-2">
                <label className="block text-sm">Button Text:</label>
                <input
                    type="text"
                    name="content"
                    value={component.content || ''}
                    onChange={(e) => {
                        editComponent({ content: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
            <div className="mb-2">
                <label className="block text-sm">Button Color:</label>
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
                <label className="block text-sm">Text Color:</label>
                <input
                    type="color"
                    name="textColor"
                    value={component.textColor || '#ffffff'}
                    onChange={(e) => {
                        editComponent({ textColor: e.target.value });
                    }}
                    className="border p-1 w-full"
                />
            </div>
        </div>
    );
};

export default ButtonEditor;
