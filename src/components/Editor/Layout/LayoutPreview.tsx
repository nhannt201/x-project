// src/components/Preview.tsx
import React, { useEffect, useState } from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import ComponentRenderer from '../../ComponentRenderer'
import { ComponentType } from '@/types/layout'
import useGridSettings from '@/hooks/useGridSettings'

type PreviewProps = {
    components: ComponentType[]
}

const PADDING = 40; // Thêm padding cho chế độ auto-fit

const Preview: React.FC<PreviewProps> = ({ components }) => {
    const { settings } = useGridSettings();
    const { autoWidth, pageWidth, pageHeight, pageColor } = settings;

    const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth)

    // Cập nhật kích thước cửa sổ khi thay đổi
    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth)
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    // Thiết lập layout cho GridLayout
    const layout: Layout[] = components.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10),
        h: Math.round(comp.h * 10),
    }))

    const maxRows = Math.floor(pageHeight / 3);
    const layoutWidth = autoWidth ? windowWidth - 2 * PADDING : pageWidth

    return (
        <div
            className="flex justify-center items-center  w-full h-full" // Căn giữa nội dung bằng Flexbox
        >
            <div
                className="relative"
                style={{
                    width: `${layoutWidth}px`,
                    height: `${pageHeight}px`,
                    backgroundColor: pageColor,
                    paddingLeft: autoWidth ? `${PADDING}px` : '0',
                    paddingRight: autoWidth ? `${PADDING}px` : '0',
                    boxSizing: 'border-box', // Đảm bảo padding không làm thay đổi kích thước tổng thể
                }}
            >
                <GridLayout
                    className="layout"
                    layout={layout}
                    cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
                    rowHeight={3} // Giảm chiều cao hàng để có bước nhảy nhỏ hơn
                    width={layoutWidth}
                    maxRows={maxRows}
                    isResizable={false}
                    isDraggable={false}
                    compactType={null} // Cho phép grid items đè lên nhau
                    margin={[0, 0]} // Không có margin giữa các items
                    containerPadding={[0, 0]}
                    allowOverlap={true}
                    autoSize={false}
                >
                    {components.map((comp) => (
                        <div key={comp.id}>
                            <ComponentRenderer component={comp} />
                        </div>
                    ))}
                </GridLayout>
            </div>
        </div>
    )
}

export default Preview
