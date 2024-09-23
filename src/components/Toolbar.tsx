// src/components/Toolbar.tsx
import React from 'react'

type ComponentType = {
    type: string
    content: string
}

type ToolbarProps = {
    addComponent: (component: ComponentType) => void
}

const Toolbar: React.FC<ToolbarProps> = ({ addComponent }) => {
    const components: ComponentType[] = [
        { type: 'text', content: 'Text Component' },
        { type: 'button', content: 'Button Component' },
        // Thêm các component khác nếu cần
    ]

    const handleDragStart = (event: React.DragEvent<HTMLButtonElement>, component: ComponentType) => {
        event.dataTransfer.setData('componentType', component.type)
        event.dataTransfer.setData('componentContent', component.content)
        // Đặt hiệu ứng kéo thả
        event.dataTransfer.effectAllowed = 'move'
    }

    return (
        <div className="toolbar w-60 bg-gray-100 p-4">
            <h3 className="mb-4 text-lg font-bold">Toolbar</h3>
            {components.map((comp, index) => (
                <button
                    key={index}
                    draggable
                    onDragStart={(e) => handleDragStart(e, comp)}
                    className="mb-2 w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-grab"
                >
                    {comp.content}
                </button>
            ))}
        </div>
    )
}

export default Toolbar
