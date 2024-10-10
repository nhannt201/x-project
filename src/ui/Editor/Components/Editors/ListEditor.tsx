// src/components/editors/ListEditor.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type ListEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const ListEditor: React.FC<ListEditorProps> = ({ component, editComponent }) => {
    const { listType = 'unordered', listItems = [] } = component;

    const handleListItemChange = (index: number, value: string) => {
        const newItems = [...listItems];
        newItems[index] = value;
        editComponent({ listItems: newItems });
    };

    const addListItem = () => {
        editComponent({ listItems: [...listItems, ''] });
    };

    const removeListItem = (index: number) => {
        const newItems = listItems.filter((_, i) => i !== index);
        editComponent({ listItems: newItems });
    };

    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">List Type:</label>
                <select
                    value={listType}
                    onChange={(e) => editComponent({ listType: e.target.value as 'unordered' | 'ordered' })}
                    className="border p-1 w-full"
                >
                    <option value="unordered">Unordered List</option>
                    <option value="ordered">Ordered List</option>
                </select>
            </div>

            <div className="mb-2">
                <label className="block text-sm">List Items:</label>
                {listItems.map((item, index) => (
                    <div key={index} className="flex items-center mb-1">
                        <input
                            type="text"
                            value={item}
                            onChange={(e) => handleListItemChange(index, e.target.value)}
                            className="border p-1 w-full"
                        />
                        <button
                            type="button"
                            onClick={() => removeListItem(index)}
                            className="ml-2 text-red-500"
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button type="button" onClick={addListItem} className="mt-2 p-1 bg-blue-500 text-white rounded">
                    Add Item
                </button>
            </div>
        </div>
    );
};

export default ListEditor;
