// src/components/Layout.tsx

import React, { useState } from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import ComponentRenderer from './ComponentRenderer'
import Popover from './Popover'
import { ComponentType } from '@/types/layout'



type LayoutProps = {
    components: ComponentType[]
    setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>
    setSelectedComponent: (id: number | null) => void
    selectedComponent: number | null
}

const LayoutComponent: React.FC<LayoutProps> = ({
    components,
    setComponents,
    setSelectedComponent,
    selectedComponent,
}) => {
    const [isDragging, setIsDragging] = useState(false)

    // Thiết lập cols và rowHeight để mô phỏng bước nhảy 0.1
    const layout: Layout[] = components.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10), // Nhân với 10 để mô phỏng bước nhảy 0.1
        h: Math.round(comp.h * 10), // Nhân với 10 để mô phỏng bước nhảy 0.1
        minW: 3,
        minH: 2
    }))

    // Helper function để so sánh layouts
    const isLayoutEqual = (newLayout: Layout[], components: ComponentType[]) => {
        // Kiểm tra số lượng phần tử
        if (newLayout.length !== components.length) return false

        return newLayout.every(layoutItem => {
            const comp = components.find(c => c.id.toString() === layoutItem.i)
            if (!comp) return false
            return (
                comp.x === layoutItem.x &&
                comp.y === layoutItem.y &&
                comp.w === layoutItem.w / 10 && // Chia lại để khôi phục kích thước ban đầu
                comp.h === layoutItem.h / 10    // Chia lại để khôi phục kích thước ban đầu
            )
        })
    }


    const onLayoutChange = (newLayout: Layout[]) => {
        if (isLayoutEqual(newLayout, components)) {
            return
        }
        console.log('updated layout.')

        const updatedComponents = components.map((comp) => {
            const layoutItem = newLayout.find((item) => item.i === comp.id.toString())

            if (layoutItem) {
                return {
                    ...comp,
                    x: layoutItem.x,
                    y: layoutItem.y,
                    w: layoutItem.w / 10, // Chia lại để khôi phục kích thước ban đầu
                    h: layoutItem.h / 10, // Chia lại để khôi phục kích thước ban đầu
                }
            }
            return comp
        })
        setComponents(updatedComponents)

    }

    const removeComponent = (id: number) => {
        setComponents(components.filter((comp) => comp.id !== id))
        setSelectedComponent(null)
    }

    const editComponent = (id: number, newProps: Partial<ComponentType>) => {
        setComponents(
            components.map((comp) => (comp.id === id ? { ...comp, ...newProps } : comp))
        )
    }

    const onDrop = (layout: Layout[], layoutItem: Layout, _event: DragEvent) => {
        const droppedType = _event.dataTransfer?.getData('componentType')
        const droppedContent = _event.dataTransfer?.getData('componentContent')

        if (droppedType && droppedContent) {
            const newComponent: ComponentType = {
                id: Date.now(),
                type: droppedType,
                content: droppedContent,
                x: layoutItem.x,
                y: layoutItem.y,
                w: 3, // 0.3 bước nhảy
                h: 2, // 0.2 bước nhảy
            }
            setComponents([...components, newComponent])
        }
    }

    return (
        <div className="bg-gray-200 min-h-screen flex items-center">
            <div className="mx-auto mt-4" style={{ width: '1200px', height: '1000px' }}>
                <GridLayout
                    className="layout"
                    layout={layout}
                    cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
                    rowHeight={3} // Giảm chiều cao hàng để có bước nhảy nhỏ hơn
                    width={1200}
                    onLayoutChange={onLayoutChange}
                    isDroppable={true}
                    onDrop={onDrop}
                    dropTargetType="COMPONENT"
                    isResizable={true}
                    onDragStart={() => setIsDragging(true)}
                    onDragStop={(item: Layout[]) => {
                        //  setIsDragging(false)
                        onLayoutChange(item)
                    }}
                    compactType={null} // Cho phép grid items đè lên nhau
                    margin={[0, 0]} // Không có margin giữa các items
                    containerPadding={[0, 0]}
                    allowOverlap={true} // Cho phép đè lên nhau
                    autoSize={components.length > 0} // Container không tự động điều chỉnh kích thước
                >
                    {components.map((comp) => (
                        <div
                            key={comp.id}
                            id={`grid-item-${comp.id}`}
                            className={`cursor-pointer bg-transparent ${comp.id === selectedComponent
                                ? 'border border-blue-500'
                                : 'border border-gray-300'
                                }`}
                            onClick={() => {
                                if (isDragging) {
                                    setSelectedComponent(comp.id)
                                    setIsDragging(false)
                                }
                            }}
                        >
                            <ComponentRenderer
                                component={comp}
                                editComponent={(newProps) => editComponent(comp.id, newProps)}
                            />
                        </div>
                    ))}
                    {selectedComponent !== null && (
                        <Popover
                            component={components.find((comp) => comp.id === selectedComponent)!}
                            editComponent={(newProps) => editComponent(selectedComponent, newProps)}
                            removeComponent={() => removeComponent(selectedComponent)}
                            closePopover={() => setSelectedComponent(null)}
                        />
                    )}
                </GridLayout>
            </div>
        </div>
    )
}

export default LayoutComponent
