// src/components/ComponentRenderer.tsx
import React from 'react'

type ComponentType = {
    id: number
    type: string
    content: string
    fontSize?: number
    backgroundColor?: string
    textColor?: string
}

type ComponentRendererProps = {
    component: ComponentType
    editComponent: (id: number, newProps: Partial<ComponentType>) => void
}

const ComponentRenderer: React.FC<ComponentRendererProps> = ({ component, editComponent }) => {
    const { id, type, content, fontSize, backgroundColor, textColor } = component

    return (
        <div>
            {type === 'text' && (
                <p
                    style={{
                        fontSize: fontSize || 16,
                        backgroundColor: backgroundColor || 'transparent',
                        color: textColor || '#000000',
                    }}
                >
                    {content}
                </p>
            )}
            {type === 'button' && (
                <button
                    style={{
                        backgroundColor: backgroundColor || '#00ff00',
                        color: textColor || '#ffffff',
                    }}
                    className="p-2 rounded w-full"
                >
                    {content}
                </button>
            )}
            {/* Thêm các loại component khác tại đây */}
        </div>
    )
}

export default ComponentRenderer
