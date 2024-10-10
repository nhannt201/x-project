// src/components/renderers/ImageRenderer.tsx
import React from 'react';
import { ComponentType } from "@/types/layout";

type ImageRendererProps = {
    component: ComponentType;
};

const ImageRenderer: React.FC<ImageRendererProps> = ({ component }) => {
    const { src, objectFit, customWidth, customHeight } = component;

    if (!src) {
        return <div>No image source provided</div>;
    }

    return (
        <img
            src={src}
            alt="User provided"
            style={{
                width: customWidth ? `${customWidth}px` : '100%',
                height: customHeight ? `${customHeight}px` : '100%',
                objectFit: objectFit || 'cover',
            }}
        />
    );
};

export default ImageRenderer;
