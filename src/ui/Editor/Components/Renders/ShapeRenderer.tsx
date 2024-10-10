// src/components/renderers/ShapeRenderer.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type ShapeRendererProps = {
    component: ComponentType;
};

const ShapeRenderer: React.FC<ShapeRendererProps> = ({ component }) => {
    const { shapeType, backgroundColor, borderRadius, customWidth, customHeight } = component;

    const styles: React.CSSProperties = {
        backgroundColor: backgroundColor || '#000000',
        width: customWidth ? `${customWidth}px` : '100%',
        height: customHeight ? `${customHeight}px` : '100%',
    };

    if (shapeType === 'circle') {
        styles.borderRadius = '50%';
    } else {
        styles.borderRadius = `${borderRadius || 0}px`;
        if (shapeType === 'square') {
            styles.height = styles.width;
        }
    }

    return <div style={styles}></div>;
};

export default ShapeRenderer;
