// src/components/editors/FormEditor.tsx

import React, { useState } from 'react';
import { ComponentType } from "@/types/layout";

type FormEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

type FormField = {
    label: string;
    name: string;
    type: string;
    options?: string[]; // For select type
    value?: string;
    placeholder?: string;
    defaultValue?: string;
};

const FormEditor: React.FC<FormEditorProps> = ({ component, editComponent }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { apiUrl = '', apiKey = '', formFields = [] } = component;

    // Basic info: Form Title
    const [formTitle, setFormTitle] = useState(component.formTitle || '');

    const handleFormTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormTitle(e.target.value);
        editComponent({ formTitle: e.target.value });
    };

    // Advanced settings in modal
    const handleFieldChange = (index: number, field: Partial<FormField>) => {
        const newFields = [...formFields];
        newFields[index] = { ...newFields[index], ...field };
        editComponent({ formFields: newFields });
    };

    const addFormField = () => {
        editComponent({
            formFields: [...formFields, { label: '', name: '', type: 'text', defaultValue: '', placeholder: '' }],
        });
    };

    const removeFormField = (index: number) => {
        const newFields = formFields.filter((_, i) => i !== index);
        editComponent({ formFields: newFields });
    };

    return (
        <div>
            {/* Basic Settings */}
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Form Title:</label>
                <input
                    type="text"
                    value={formTitle}
                    onChange={handleFormTitleChange}
                    className="border p-2 w-full rounded"
                    placeholder="Enter form title"
                />
            </div>

            {/* Advanced Settings */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="mt-2 p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
                Edit Form Fields
            </button>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div
                        className="bg-white rounded-lg overflow-hidden w-full max-w-3xl mx-4"
                        style={{ maxHeight: '90vh' }}
                    >
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-semibold">Edit Form Fields</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto" style={{ maxHeight: '70vh' }}>
                            {/* API Settings */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">API URL:</label>
                                <input
                                    type="text"
                                    value={apiUrl}
                                    onChange={(e) => editComponent({ apiUrl: e.target.value })}
                                    className="border p-2 w-full rounded"
                                    placeholder="Enter API URL"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">API Key:</label>
                                <input
                                    type="text"
                                    value={apiKey}
                                    onChange={(e) => editComponent({ apiKey: e.target.value })}
                                    className="border p-2 w-full rounded"
                                    placeholder="Enter API Key"
                                />
                            </div>

                            {/* Form Fields */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Form Fields:</label>
                                {formFields.map((field, index) => (
                                    <div key={index} className="mb-6 border p-4 rounded bg-gray-50">
                                        <div className="flex justify-between items-center mb-2">
                                            <h3 className="text-md font-semibold">Field {index + 1}</h3>
                                            <button
                                                type="button"
                                                onClick={() => removeFormField(index)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                Remove Field
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium">Label:</label>
                                                <input
                                                    type="text"
                                                    value={field.label}
                                                    onChange={(e) => handleFieldChange(index, { label: e.target.value })}
                                                    className="border p-2 w-full rounded"
                                                    placeholder="Enter field label"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Name:</label>
                                                <input
                                                    type="text"
                                                    value={field.name}
                                                    onChange={(e) => handleFieldChange(index, { name: e.target.value })}
                                                    className="border p-2 w-full rounded"
                                                    placeholder="Enter field name"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Type:</label>
                                                <select
                                                    value={field.type}
                                                    onChange={(e) => handleFieldChange(index, { type: e.target.value })}
                                                    className="border p-2 w-full rounded"
                                                >
                                                    <option value="text">Text</option>
                                                    <option value="email">Email</option>
                                                    <option value="number">Number</option>
                                                    <option value="date">Date</option>
                                                    <option value="select">Select</option>
                                                    {/* Add other field types if needed */}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Default Value:</label>
                                                <input
                                                    type="text"
                                                    value={field.defaultValue || ''}
                                                    onChange={(e) => handleFieldChange(index, { defaultValue: e.target.value })}
                                                    className="border p-2 w-full rounded"
                                                    placeholder="Enter default value"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium">Placeholder:</label>
                                                <input
                                                    type="text"
                                                    value={field.placeholder || ''}
                                                    onChange={(e) => handleFieldChange(index, { placeholder: e.target.value })}
                                                    className="border p-2 w-full rounded"
                                                    placeholder="Enter placeholder"
                                                />
                                            </div>
                                        </div>
                                        {/* Options for 'select' type */}
                                        {field.type === 'select' && (
                                            <div className="mt-4">
                                                <label className="text-sm font-medium">Options:</label>
                                                {(field.options || []).map((option, optIndex) => (
                                                    <div key={optIndex} className="flex items-center mb-1">
                                                        <input
                                                            type="text"
                                                            value={option}
                                                            onChange={(e) => {
                                                                const newOptions = [...(field.options || [])];
                                                                newOptions[optIndex] = e.target.value;
                                                                handleFieldChange(index, { options: newOptions });
                                                            }}
                                                            className="border p-2 w-full rounded"
                                                            placeholder={`Option ${optIndex + 1}`}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newOptions = [...(field.options || [])];
                                                                newOptions.splice(optIndex, 1);
                                                                handleFieldChange(index, { options: newOptions });
                                                            }}
                                                            className="ml-2 text-red-500 hover:text-red-700"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const newOptions = [...(field.options || []), ''];
                                                        handleFieldChange(index, { options: newOptions });
                                                    }}
                                                    className="mt-2 p-2 bg-green-500 text-white rounded hover:bg-green-600"
                                                >
                                                    Add Option
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addFormField}
                                    className="mt-2 p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Add Field
                                </button>
                            </div>
                        </div>
                        <div className="flex justify-end p-4 border-t">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FormEditor;
