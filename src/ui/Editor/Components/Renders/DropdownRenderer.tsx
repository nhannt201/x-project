// src/components/renderers/DropdownRenderer.tsx

import React, { useState } from 'react';
import { ComponentType } from "@/types/layout";

type DropdownRendererProps = {
    component: ComponentType;
};

const DropdownRenderer: React.FC<DropdownRendererProps> = ({ component }) => {
    const { dropdownOptions = [], selectedOption } = component;
    const [value, setValue] = useState(selectedOption || '');

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setValue(e.target.value);
        // Bạn có thể cập nhật selectedOption nếu cần
    };

    return (
        <select value={value} onChange={handleChange} className="border p-1 w-full">
            {dropdownOptions.map((option, index) => (
                <option key={index} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
};

export default DropdownRenderer;
