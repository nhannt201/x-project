// src/components/editors/DropdownEditor.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type DropdownEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const DropdownEditor: React.FC<DropdownEditorProps> = ({ component, editComponent }) => {
    const { dropdownOptions = [], selectedOption = '' } = component;

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...dropdownOptions];
        newOptions[index] = value;
        editComponent({ dropdownOptions: newOptions });
    };

    const addOption = () => {
        editComponent({ dropdownOptions: [...dropdownOptions, ''] });
    };

    const removeOption = (index: number) => {
        const newOptions = dropdownOptions.filter((_, i) => i !== index);
        editComponent({ dropdownOptions: newOptions });
    };

    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">Dropdown Options:</label>
                {dropdownOptions.map((option, index) => (
                    <div key={index} className="flex items-center mb-1">
                        <input
                            type="text"
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            className="border p-1 w-full"
                        />
                        <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="ml-2 text-red-500"
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button type="button" onClick={addOption} className="mt-2 p-1 bg-blue-500 text-white rounded">
                    Add Option
                </button>
            </div>
        </div>
    );
};

export default DropdownEditor;
