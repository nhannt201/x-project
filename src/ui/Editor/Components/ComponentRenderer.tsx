import React from 'react';
import { ComponentType } from "@/types/layout";
import TextRenderer from './Renders/TextRenderer';
import ButtonRenderer from './Renders/ButtonRenderer';
import ShapeRenderer from './Renders/ShapeRenderer';
import ImageRenderer from './Renders/ImageRenderer';
import LineRenderer from './Renders/LineRenderer';
import ListRenderer from './Renders/ListRenderer';
import TableRenderer from './Renders/TableRenderer';



// Thêm các renderer khác nếu cần

type ComponentRendererProps = {
    component: ComponentType;
    isEditMode?: boolean;
    isHiddenOverflow?: boolean
};

const ComponentRenderer: React.FC<ComponentRendererProps> = ({ component, isEditMode = false, isHiddenOverflow = true }) => {
    const renderComponent = () => {
        switch (component.type) {
            case 'text':
                return <TextRenderer component={component} />;
            case 'button':
                return <ButtonRenderer component={component} />;
            case 'shape':
                return <ShapeRenderer component={component} />;
            case 'image':
                return <ImageRenderer component={component} />;
            case 'line':
                return <LineRenderer component={component} />;
            case 'text':
                return <TextRenderer component={component} />;
            case 'list':
                return <ListRenderer component={component} />;
            case 'table':
                return <TableRenderer component={component} />;
            // Thêm các case khác cho các component khác
            default:
                return <div>Cannot render this component</div>;
        }
    };

    const listAllowOverflow = ['button']
    const canOverflow = listAllowOverflow.includes(component.type)

    if (isEditMode) {
        return (
            <div className={`w-full h-full overflow-hidden pointer-events-none select-none`}>
                {renderComponent()}
            </div>
        );
    }
    return (
        <div className={`w-full h-full ${canOverflow ? '' : isHiddenOverflow ? 'overflow-hidden' : ''}`}>
            {renderComponent()}
        </div>
    );
};

export default ComponentRenderer;
