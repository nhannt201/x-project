// src/components/Preview.tsx
import React, { useEffect, useState } from 'react'
import GridLayout, { Layout } from 'react-grid-layout'
import { ComponentType } from '@/types/layout'
import useGridSettings from '@/hooks/useGridSettings';
import ComponentRenderer from '../ComponentRenderer';

type PreviewProps = {
    components: ComponentType[];
}

const Preview: React.FC<PreviewProps> = ({ components }) => {
    const { settings, pageSetting } = useGridSettings();
    const { autoWidth, layoutWidth, layoutHeight, layoutColor, pageBackgroundColor } = settings;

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

    const maxRows = layoutHeight / 3;
    const layoutWidthBySetting = autoWidth ? windowWidth : layoutWidth

    // const getdeviceSize = (): { width: number; height: number } => {
    //     switch (deviceSize) {
    //         case 'mobile':
    //             return ({
    //                 width: 360,
    //                 height: 640
    //             })
    //         case 'tablet':
    //             return ({
    //                 width: 728,
    //                 height: 1024
    //             })
    //         case 'desktop':
    //         default:
    //             return ({
    //                 width: layoutWidthBySetting,
    //                 height: layoutHeight
    //             })

    //     }
    // };

    return (
        <div
            className={`flex w-full h-full ${pageSetting.alignmentClass}`}
            style={{ backgroundColor: pageBackgroundColor }}
        >
            <div
                className="relative"
                style={{
                    backgroundColor: layoutColor,
                    width: `${layoutWidthBySetting}px`,
                    height: `${layoutHeight}px`
                }}
            >
                <GridLayout
                    className="layout"
                    layout={layout}
                    cols={120} // Tăng số cột để có bước nhảy nhỏ hơn
                    rowHeight={3} // Giảm chiều cao hàng để có bước nhảy nhỏ hơn
                    width={layoutWidthBySetting}
                    maxRows={maxRows}
                    isResizable={false}
                    isDraggable={false}
                    compactType={null} // Cho phép grid items đè lên nhau
                    margin={[0, 0]} // Không có margin giữa các items
                    containerPadding={[0, 0]}
                    allowOverlap={true}
                    autoSize={false}
                    useCSSTransforms={false}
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
