// src/pages/index.tsx
import { useState, useEffect } from 'react'
import Toolbar from '@/components/Toolbar'
import LayoutComponent from '@/components/Layout'
import Preview from '@/components/Preview'
import Popover from '@/components/Popover'

type ComponentType = {
    id: number
    type: string
    content: string
    x: number
    y: number
    w: number
    h: number
    fontSize?: number
    backgroundColor?: string
    isLocked?: boolean
    textColor?: string
}

const Home: React.FC = () => {
    const [components, setComponents] = useState<ComponentType[]>([])
    const [showPreview, setShowPreview] = useState(false)
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null)

    // Lưu trạng thái vào localStorage
    useEffect(() => {
        const savedComponents = localStorage.getItem('components')
        if (savedComponents) {
            setComponents(JSON.parse(savedComponents))
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('components', JSON.stringify(components))
    }, [components])

    const addComponent = (component: { type: string; content: string }) => {
        const newComponent: ComponentType = {
            id: Date.now(),
            type: component.type,
            content: component.content,
            x: 0,
            y: Infinity, // Thêm vào vị trí mới nhất
            w: 3,
            h: 2,
            // Thêm các thuộc tính khác nếu cần
        }
        setComponents([...components, newComponent])
    }

    const handlePreview = () => {
        console.log('Components:', components)
        setShowPreview(true)
        setSelectedComponent(null)
    }

    const handleEdit = () => {
        setShowPreview(false)
    }

    // Tìm component được chọn
    const selectedComp = components.find((comp) => comp.id === selectedComponent)

    // Hàm xóa component
    const handleRemoveComponent = () => {
        if (selectedComponent !== null) {
            setComponents(components.filter((comp) => comp.id !== selectedComponent))
            setSelectedComponent(null)
        }
    }

    return (
        <div className="flex h-screen">
            {!showPreview && <Toolbar addComponent={addComponent} />}
            <div className="flex-1 relative">
                {!showPreview ? (
                    <LayoutComponent
                        components={components}
                        setComponents={setComponents}
                        setSelectedComponent={setSelectedComponent}
                        selectedComponent={selectedComponent} // Truyền selectedComponent vào LayoutComponent
                    />
                ) : (
                    <Preview components={components} />
                )}
                <div className="absolute bottom-4 right-4">
                    {!showPreview ? (
                        <button
                            onClick={handlePreview}
                            className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Preview
                        </button>
                    ) : (
                        <button
                            onClick={handleEdit}
                            className="p-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                        >
                            Edit
                        </button>
                    )}
                </div>
                {/* Popover chỉnh sửa component */}
                {selectedComponent !== null && !showPreview && selectedComp && (
                    <Popover
                        component={selectedComp}
                        editComponent={(newProps) => {
                            setComponents(
                                components.map((comp) =>
                                    comp.id === selectedComponent ? { ...comp, ...newProps } : comp
                                )
                            )
                        }}
                        removeComponent={handleRemoveComponent} // Truyền hàm xóa vào Popover
                        closePopover={() => setSelectedComponent(null)}
                    />
                )}
            </div>
        </div>
    )
}

export default Home
