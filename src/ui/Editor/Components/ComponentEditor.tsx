// src/components/ComponentEditor.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";
import TextEditor from './Editors/TextEditor';
import ButtonEditor from './Editors/ButtonEditor';
import ShapeEditor from './Editors/ShapeEditor';
import ImageEditor from './Editors/ImageEditor';
import LineEditor from './Editors/LineEditor';
import ListEditor from './Editors/ListEditor';
import TableEditor from './Editors/TableEditor';
import FormEditor from './Editors/FormEditor';
import SocialMediaEditor from './Editors/SocialMediaEditor';
import DropdownEditor from './Editors/DropdownEditor';

// Thêm các editor khác nếu cần

type ComponentEditorProps = {
    component?: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
    removeComponent: () => void;
};

const ComponentEditor: React.FC<ComponentEditorProps> = ({ component, editComponent, removeComponent }) => {
    if (!component) return <div>Select a component to edit</div>;

    const renderEditor = () => {
        switch (component.type) {
            case 'text':
                return <TextEditor component={component} editComponent={editComponent} />;
            case 'button':
                return <ButtonEditor component={component} editComponent={editComponent} />;
            case 'shape':
                return <ShapeEditor component={component} editComponent={editComponent} />;
            case 'image':
                return <ImageEditor component={component} editComponent={editComponent} />;
            case 'line':
                return <LineEditor component={component} editComponent={editComponent} />;
            case 'text':
                return <TextEditor component={component} editComponent={editComponent} />;
            case 'list':
                return <ListEditor component={component} editComponent={editComponent} />;
            case 'table':
                return <TableEditor component={component} editComponent={editComponent} />;
            case 'form':
                return <FormEditor component={component} editComponent={editComponent} />;
            case 'social-media':
                return <SocialMediaEditor component={component} editComponent={editComponent} />;
            case 'dropdown':
                return <DropdownEditor component={component} editComponent={editComponent} />;
            // Thêm các case khác cho các component khác
            default:
                return <div>No editor available for this component</div>;
        }
    };

    return (
        <div className="flex flex-col h-full w-full">
            <h4 className="text-md font-semibold mb-2">Edit Component</h4>
            <div className="bg-white border rounded shadow-lg p-4 overflow-auto">
                {renderEditor()}
                {/* Nút xóa */}
                <button
                    onClick={() => {
                        removeComponent();
                    }}
                    className="mt-4 w-full p-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                    Delete Component
                </button>
            </div>
        </div>
    );
};

export default ComponentEditor;
