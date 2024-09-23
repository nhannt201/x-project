import React from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import ComponentRenderer from './ComponentRenderer'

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

type PreviewProps = {
    components: ComponentType[]
}

const Preview: React.FC<PreviewProps> = ({ components }) => {
    // Thiết lập layout cho GridLayout
    const layout: Layout[] = components.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10),
        h: Math.round(comp.h * 10),
    }))

    return (
        <GridLayout
            className="layout"
            layout={layout}
            cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
            rowHeight={3} // Giảm chiều cao hàng để có bước nhảy nhỏ hơn
            width={window.innerWidth}
            isResizable={false}
            isDraggable={false}
            compactType={null} // Cho phép grid items đè lên nhau
            margin={[0, 0]} // Không có margin giữa các items
            containerPadding={[0, 0]}
            allowOverlap={true} // Cho phép đè lên nhau
            autoSize={true} // Container tự động điều chỉnh kích thước
        >
            {components.map((comp) => (
                <div key={comp.id}>
                    <ComponentRenderer component={comp} />
                </div>
            ))}
        </GridLayout>
    )
}

export default Preview
