// src/components/renderers/FormRenderer.tsx

import React, { useState } from 'react';
import { ComponentType } from "@/types/layout";

type FormRendererProps = {
    component: ComponentType;
};

const FormRenderer: React.FC<FormRendererProps> = ({ component }) => {
    const { formTitle, apiUrl, apiKey, formFields = [] } = component;
    const [formData, setFormData] = useState<{ [key: string]: string }>(
        formFields.reduce((acc, field) => {
            acc[field.name] = field.defaultValue || '';
            return acc;
        }, {} as { [key: string]: string })
    );

    const handleChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!apiUrl) {
            alert('API URL is not set');
            return;
        }

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}),
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert('Form submitted successfully');
            } else {
                alert('Error submitting form');
            }
        } catch (error) {
            console.error(error);
            alert('Error submitting form');
        }
    };

    return (
        <div>
            {formTitle && <h2 className="text-xl font-semibold mb-4">{formTitle}</h2>}
            <form onSubmit={handleSubmit}>
                {formFields.map((field, index) => (
                    <div key={index} className="mb-4">
                        <label className="block text-sm font-medium mb-1">{field.label}</label>
                        {field.type === 'select' ? (
                            <select
                                name={field.name}
                                value={formData[field.name] || ''}
                                onChange={(e) => handleChange(field.name, e.target.value)}
                                className="border p-2 w-full rounded"
                            >
                                {field.options?.map((option, idx) => (
                                    <option key={idx} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type={field.type}
                                name={field.name}
                                value={formData[field.name] || ''}
                                onChange={(e) => handleChange(field.name, e.target.value)}
                                className="border p-2 w-full rounded"
                                placeholder={field.placeholder}
                            />
                        )}
                    </div>
                ))}
                <button type="submit" className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Submit
                </button>
            </form>
        </div>
    );
};

export default FormRenderer;
