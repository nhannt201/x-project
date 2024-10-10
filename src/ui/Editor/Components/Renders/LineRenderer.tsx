// src/components/renderers/LineRenderer.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";

type LineRendererProps = {
    component: ComponentType;
};

const LineRenderer: React.FC<LineRendererProps> = ({ component }) => {
    const { subtype, backgroundColor, lineThickness } = component;

    const styles: React.CSSProperties = {
        borderTopStyle: subtype || 'solid',
        borderTopColor: backgroundColor || '#000000',
        borderTopWidth: lineThickness ? `${lineThickness}px` : '2px',
        width: '100%',
    };

    return <div style={styles}></div>;
};

export default LineRenderer;
