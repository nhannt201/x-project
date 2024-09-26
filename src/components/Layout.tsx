// src/components/Layout.tsx

import React, { useState, useRef } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import ComponentRenderer from './ComponentRenderer';
import { ComponentType } from '@/types/layout';
import { isLayoutEqual } from '@/utils/layoutUtils';
import LayoutToolbar from './LayoutToolbar';

const DEFAULT_WIDTH = 1440;
const DEFAULT_HEIGHT = 1024;

const MIN_ZOOM = 0.5; // Zoom tối thiểu (50%)
const MAX_ZOOM = 2;   // Zoom tối đa (200%)
const ZOOM_STEP = 0.1; // Bước nhảy zoom (10%)

type LayoutProps = {
    components: ComponentType[];
    setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
    setSelectedComponent: (id: number | null) => void;
    selectedComponent: number | null;
};

const LayoutComponent: React.FC<LayoutProps> = ({
    components,
    setComponents,
    setSelectedComponent,
    selectedComponent,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [zoom, setZoom] = useState<number>(1);
    const gridRef = useRef<HTMLDivElement>(null);


    // Hàm Zoom In
    const handleZoomIn = () => {
        setZoom((prevZoom) => Math.min(prevZoom + ZOOM_STEP, MAX_ZOOM))
    }

    // Hàm Zoom Out
    const handleZoomOut = () => {
        setZoom((prevZoom) => Math.max(prevZoom - ZOOM_STEP, MIN_ZOOM))
    }

    // Hàm Fit: Điều chỉnh zoom để vừa với container
    const handleFit = () => {
        if (gridRef.current) {
            const containerWidth = gridRef.current.clientWidth
            const containerHeight = gridRef.current.clientHeight

            // Tính toán zoom để vừa với chiều rộng và chiều cao
            const zoomWidth = containerWidth / DEFAULT_WIDTH
            const zoomHeight = containerHeight / DEFAULT_HEIGHT

            // Chọn zoom nhỏ hơn để vừa cả chiều rộng và chiều cao
            const newZoom = Math.min(zoomWidth, zoomHeight, MAX_ZOOM)

            setZoom(newZoom)
        }
    }

    const handleReset = () => {
        setZoom(1)
    }



    // Thiết lập layout dựa trên components
    const layout: Layout[] = components.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10), // Nhân với 10 để mô phỏng bước nhảy 0.1
        h: Math.round(comp.h * 10), // Nhân với 10 để mô phỏng bước nhảy 0.1
        minW: 3,
        minH: 2,
    }));

    const onLayoutChange = (newLayout: Layout[]) => {
        if (isLayoutEqual(newLayout, components)) {
            return;
        }

        const updatedComponents = components.map((comp) => {
            const layoutItem = newLayout.find((item) => item.i === comp.id.toString());

            if (layoutItem) {
                return {
                    ...comp,
                    x: layoutItem.x,
                    y: layoutItem.y,
                    w: layoutItem.w / 10, // Chia lại để khôi phục kích thước ban đầu
                    h: layoutItem.h / 10, // Chia lại để khôi phục kích thước ban đầu
                };
            }
            return comp;
        });
        setComponents(updatedComponents);
    };

    const editComponent = (id: number, newProps: Partial<ComponentType>) => {
        setComponents(
            components.map((comp) => (comp.id === id ? { ...comp, ...newProps } : comp))
        );
    };

    const onDrop = (layout: Layout[], layoutItem: Layout, _event: DragEvent) => {
        const droppedType = _event.dataTransfer?.getData('componentType');
        const droppedContent = _event.dataTransfer?.getData('componentContent');

        if (droppedType && droppedContent) {
            const newComponent: ComponentType = {
                id: Date.now(),
                type: droppedType,
                content: droppedContent,
                x: layoutItem.x,
                y: layoutItem.y,
                w: 3, // 0.3 bước nhảy
                h: 2,
                minH: 2,
                minW: 3,
            };
            setComponents([...components, newComponent]);
        }
    };

    return (
        <div className="flex flex-col flex-1 overflow-hidden" ref={gridRef}>
            <LayoutToolbar
                zoomLevel={zoom}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onFit={handleFit}
                onReset={handleReset}
            />
            <div className="flex-1 overflow-auto bg-gray-200 relative">

                <div
                    className="mx-auto flex-1 m-8  relative  transition-all duration-300 ease-in-out"
                    style={{
                        width: `${DEFAULT_WIDTH * zoom}px`,
                        height: `${DEFAULT_HEIGHT}px`,
                        position: 'relative',
                    }}
                >
                    <GridLayout
                        className="layout"
                        layout={layout}
                        cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
                        rowHeight={3 * zoom}
                        width={DEFAULT_WIDTH * zoom}
                        onLayoutChange={onLayoutChange}
                        isDroppable={true}
                        onDrop={onDrop}
                        dropTargetType="COMPONENT"
                        isResizable={true}
                        onDragStart={() => setIsDragging(true)}
                        onDragStop={(currentLayout: Layout[]) => {
                            setIsDragging(false);
                            onLayoutChange(currentLayout);
                        }}
                        compactType={null}
                        margin={[0, 0]} // Loại bỏ margin
                        containerPadding={[0, 0]} // Loại bỏ containerPadding
                        allowOverlap={true}
                        autoSize={components.length > 0}
                    >
                        {components.map((comp) => (
                            <div
                                key={comp.id}
                                id={`grid-item-${comp.id}`}
                                className={`cursor-pointer bg-white ${comp.id === selectedComponent
                                    ? 'border-2 border-blue-500'
                                    : 'border border-gray-300'
                                    }`}
                                onClick={() => {
                                    if (!isDragging) {
                                        setSelectedComponent(comp.id);
                                    }
                                }}
                                style={{
                                    transform: `scale(${zoom})`,
                                    transformOrigin: 'top left',
                                    width: `${comp.w * 10 * zoom}px`,
                                    height: `${comp.h * 10 * zoom}px`,
                                    transition: 'width 0.3s ease, height 0.3s ease',
                                }}
                            >
                                <ComponentRenderer
                                    component={comp}
                                    editComponent={(newProps) => editComponent(comp.id, newProps)}
                                />
                            </div>
                        ))}
                    </GridLayout>

                </div>

            </div>
        </div>
    );
};

export default LayoutComponent;
