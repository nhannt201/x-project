// src/components/Layout.tsx

import React, { useState, useRef, useEffect } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import ComponentRenderer from '../../ComponentRenderer';
import { ComponentType } from '@/types/layout';
import { isLayoutEqual } from '@/utils/layoutUtils';
import LayoutToolbar from './LayoutToolbar';
import SettingsDialog from '@/components/SettingsDialog';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import useGridSettings from '@/hooks/useGridSettings';

const PADDING = 40; // Thêm padding cho chế độ auto-fit

type LayoutProps = {
    components: ComponentType[];
    setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
    setSelectedComponent: (id: number | null) => void;
    selectedComponent: number | null;
};

const LayoutEditor: React.FC<LayoutProps> = ({
    components,
    setComponents,
    setSelectedComponent,
    selectedComponent,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const gridRef = useRef<HTMLDivElement>(null);
    const {
        settings,
        setSettings,
        resetSettings,
        zoom,
        setZoom,
        zoomIn,
        zoomOut,
        resetZoom,
        showAutoFitMessage,
        setShowAutoFitMessage,
    } = useGridSettings();
    const { autoWidth, pageWidth, pageHeight, pageColor } = settings;

    // Adjust zoom based on settings
    const handleFit = () => {
        if (gridRef.current) {
            const containerWidth = gridRef.current.clientWidth;
            const containerHeight = gridRef.current.clientHeight;

            if (autoWidth) {
                // Zoom để vừa với chiều rộng, bao gồm padding
                const zoomWidth = (containerWidth - PADDING * 2) / pageWidth;
                const newZoom = Math.min(zoomWidth, 2);
                setZoom(newZoom);
            } else {
                // Zoom để vừa với chiều cao
                const zoomHeight = containerHeight / pageHeight;
                const newZoom = Math.min(zoomHeight, 2);
                setZoom(newZoom);
            }
        }
    };

    const handleSaveSettings = (newSettings: typeof settings) => {
        setSettings(newSettings);
        if (newSettings.autoWidth) {
            handleFit();
            setShowAutoFitMessage(true); // Hiển thị thông báo khi auto-fit được bật
        }
        // Nếu Auto Width không được bật, không gọi handleFit để giữ zoom hiện tại
    };

    // Handle resetting settings to default
    const handleResetSettings = () => {
        resetSettings();
    };

    // Open SettingsDialog
    const [openSettings, setOpenSettings] = React.useState<boolean>(false);
    const handleOpenSettings = () => setOpenSettings(true);
    const handleCloseSettings = () => setOpenSettings(false);

    // Handle ResizeObserver when autoWidth is enabled
    useEffect(() => {
        let resizeObserver: ResizeObserver | null = null;

        if (autoWidth && gridRef.current) {
            resizeObserver = new ResizeObserver(() => {
                handleFit();
            });
            resizeObserver.observe(gridRef.current);
            handleFit(); // Adjust zoom initially
        } else {
            // Khi autoWidth tắt, đặt zoom về 100%
            setZoom(1);
        }

        return () => {
            if (resizeObserver && gridRef.current) {
                resizeObserver.disconnect();
            }
        };
    }, [autoWidth, pageWidth, pageHeight]);

    // Adjust zoom when pageWidth or pageHeight changes and autoWidth is disabled
    useEffect(() => {
        if (!autoWidth) {
            setZoom(1);
        }
    }, [pageWidth, pageHeight, autoWidth]);

    // Close Snackbar
    const handleCloseSnackbar = (
        event?: React.SyntheticEvent | Event,
        reason?: string
    ) => {
        if (reason === 'clickaway') {
            return;
        }
        setShowAutoFitMessage(false);
    };

    // Set zoom to 100% when component mounts
    useEffect(() => {
        setZoom(1);
    }, [setZoom]);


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

    const maxRows = Math.floor(pageHeight / (3 * zoom));

    return (
        <div className="flex flex-col flex-1 overflow-hidden" ref={gridRef} >
            <LayoutToolbar
                zoomLevel={zoom}
                onZoomIn={zoomIn}
                onZoomOut={zoomOut}
                onReset={resetZoom} // Reset chỉ zoom
                onOpenSettings={handleOpenSettings}
            />
            <div className="flex-1 overflow-auto bg-gray-200 relative">
                <div
                    className="mx-auto flex-1 m-8  relative"
                    style={{
                        width: `${pageWidth * zoom}px`,
                        height: `${pageHeight}px`,
                        position: 'relative',
                        backgroundColor: pageColor
                    }}
                >
                    <GridLayout
                        className="layout"
                        layout={layout}
                        cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
                        rowHeight={3 * zoom}
                        width={pageWidth * zoom}
                        maxRows={maxRows}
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
                        resizeHandles={['sw', 'nw', 'se', 'ne']}
                    >
                        {components.map((comp) => (
                            <div
                                key={comp.id}
                                id={`cursor-pointer grid-item-${comp.id}`}
                                className={`bg-transparent ${comp.id === selectedComponent
                                    ? 'border border-gray-800'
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

                                }}
                            >
                                <ComponentRenderer
                                    component={comp}
                                    editComponent={(newProps) => editComponent(comp.id, newProps)}
                                    isEditMode
                                />
                            </div>
                        ))}
                    </GridLayout>

                </div>
                <SettingsDialog
                    open={openSettings}
                    onClose={handleCloseSettings}
                    currentSettings={settings}
                    onSave={handleSaveSettings}
                    onReset={handleResetSettings}
                />
                {/* Thông báo khi auto-fit được bật sử dụng MUI Snackbar */}
                <Snackbar
                    open={showAutoFitMessage}
                    autoHideDuration={4000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Alert onClose={handleCloseSnackbar} severity="info" sx={{ width: '100%' }}>
                        Auto-Fit đã được bật! Trang sẽ tự động scale theo kích thước vùng chứa.
                    </Alert>
                </Snackbar>
            </div>
        </div>
    );
};

export default LayoutEditor;
