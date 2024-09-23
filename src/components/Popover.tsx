// src/components/Popover.tsx
import React, { useRef, useEffect, useState } from 'react'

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

type PopoverProps = {
    component: ComponentType
    editComponent: (newProps: Partial<ComponentType>) => void
    removeComponent: () => void
    closePopover: () => void
}

const Popover: React.FC<PopoverProps> = ({ component, editComponent, removeComponent, closePopover }) => {
    const popoverRef = useRef<HTMLDivElement>(null)
    const [position, setPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 })

    // Đóng popover khi click bên ngoài
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                closePopover()
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [closePopover])

    // Tính toán vị trí của popover dựa trên vị trí của component
    useEffect(() => {
        const element = document.getElementById(`grid-item-${component.id}`)
        if (element) {
            const rect = element.getBoundingClientRect()
            setPosition({
                top: rect.top + window.scrollY + rect.height + 10, // 10px dưới component
                left: rect.left + window.scrollX, // Căn lề trái
            })
        }
    }, [component.id])

    return (
        <div
            ref={popoverRef}
            className="absolute z-50 bg-white border rounded shadow-lg p-4"
            style={{ top: position.top, left: position.left }}
        >
            <h4 className="text-md font-semibold mb-2">Edit Component</h4>
            {component.type === 'text' && (
                <div>
                    {/* Edit Content */}
                    <div className="mb-2">
                        <label className="block text-sm">Content:</label>
                        <textarea
                            name="content"
                            value={component.content}
                            onChange={(e) => {
                                editComponent({ content: e.target.value })
                            }}
                            className="border p-1 w-full resize-none"
                            rows={3}
                        />
                    </div>
                    <div className="mb-2">
                        <label className="block text-sm">Font Size:</label>
                        <input
                            type="number"
                            name="fontSize"
                            value={component.fontSize || 16}
                            onChange={(e) => {
                                const value = parseInt(e.target.value) || 16
                                editComponent({ fontSize: value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                    <div className="mb-2">
                        <label className="block text-sm">Text Color:</label>
                        <input
                            type="color"
                            name="textColor"
                            value={component.textColor || '#000000'}
                            onChange={(e) => {
                                editComponent({ textColor: e.target.value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                    <div className="mb-2">
                        <label className="block text-sm">Background Color:</label>
                        <input
                            type="color"
                            name="backgroundColor"
                            value={component.backgroundColor || '#ffffff'}
                            onChange={(e) => {
                                editComponent({ backgroundColor: e.target.value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                </div>
            )}
            {component.type === 'button' && (
                <div>
                    {/* Edit Button Content */}
                    <div className="mb-2">
                        <label className="block text-sm">Button Text:</label>
                        <input
                            type="text"
                            name="content"
                            value={component.content}
                            onChange={(e) => {
                                editComponent({ content: e.target.value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                    <div className="mb-2">
                        <label className="block text-sm">Button Color:</label>
                        <input
                            type="color"
                            name="backgroundColor"
                            value={component.backgroundColor || '#00ff00'}
                            onChange={(e) => {
                                editComponent({ backgroundColor: e.target.value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                    <div className="mb-2">
                        <label className="block text-sm">Text Color:</label>
                        <input
                            type="color"
                            name="textColor"
                            value={component.textColor || '#ffffff'}
                            onChange={(e) => {
                                editComponent({ textColor: e.target.value })
                            }}
                            className="border p-1 w-full"
                        />
                    </div>
                </div>
            )}
            {/* Nút xóa */}
            <button
                onClick={() => {
                    removeComponent()
                    closePopover()
                }}
                className="mt-4 w-full p-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
                Delete Component
            </button>
        </div>
    )
}

export default Popover
