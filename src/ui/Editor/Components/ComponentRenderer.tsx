import React from 'react';
import { ComponentType } from "@/types/layout";
import TextRenderer from './Renders/TextRenderer';
import ButtonRenderer from './Renders/ButtonRenderer';
import ShapeRenderer from './Renders/ShapeRenderer';
import ImageRenderer from './Renders/ImageRenderer';
import LineRenderer from './Renders/LineRenderer';
import ListRenderer from './Renders/ListRenderer';
import TableRenderer from './Renders/TableRenderer';
import FormRenderer from './Renders/FormRenderer';
import SocialMediaRenderer from './Renders/SocialMediaRenderer';
import DropdownRenderer from './Renders/DropdownRenderer';



// Thêm các renderer khác nếu cần

type ComponentRendererProps = {
    component: ComponentType;
    editComponent?: (id: number, newProps: Partial<ComponentType>) => void;
    isEditMode?: boolean;
};

const ComponentRenderer: React.FC<ComponentRendererProps> = ({ component, editComponent, isEditMode = false }) => {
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
            case 'form':
                return <FormRenderer component={component} />;
            case 'social-media':
                return <SocialMediaRenderer component={component} />;
            case 'dropdown':
                return <DropdownRenderer component={component} />;
            // Thêm các case khác cho các component khác
            default:
                return <div>Cannot render this component</div>;
        }
    };

    return (
        <div className={`w-full h-full overflow-hidden ${isEditMode ? 'pointer-events-none' : ''}`}>
            {renderComponent()}
        </div>
    );
};

export default ComponentRenderer;
