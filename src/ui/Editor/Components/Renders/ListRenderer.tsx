// src/components/renderers/ListRenderer.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type ListRendererProps = {
    component: ComponentType;
};

const ListRenderer: React.FC<ListRendererProps> = ({ component }) => {
    const { listType = 'unordered', listItems = [] } = component;

    if (listType === 'ordered') {
        return (
            <ol>
                {listItems.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ol>
        );
    } else {
        return (
            <ul>
                {listItems.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul>
        );
    }
};

export default ListRenderer;
