import React from 'react';
import { ComponentType } from "@/types/layout";

type ButtonRendererProps = {
    component: ComponentType;
};

const ButtonRenderer: React.FC<ButtonRendererProps> = ({ component }) => {
    const { content, backgroundColor, textColor } = component;

    return (
        <button
            style={{
                backgroundColor: backgroundColor || '#000000',
                color: textColor || '#ffffff',
            }}
            className="p-2 rounded w-full h-full"
        >
            {content}
        </button>
    );
};

export default ButtonRenderer;
