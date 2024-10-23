'use client'
import React, { useEffect, useState } from 'react'
import { Responsive, WidthProvider, Layouts, Layout } from 'react-grid-layout'
import { ComponentType } from '@/types/layout'
import useGridSettings from '@/hooks/useGridSettings'
import { Page } from '@/types/page'
import ComponentRenderer from '../Components/ComponentRenderer'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

// Sử dụng WidthProvider để tự động cung cấp chiều rộng cho Responsive
const ResponsiveGridLayout = WidthProvider(Responsive)

type PreviewProps = {
    components: ComponentType[];
    pageData: Page
}

const Preview: React.FC<PreviewProps> = ({ components, pageData }) => {
    const { settings, pageSetting } = useGridSettings(pageData)
    const { autoWidth: configAutoWidth, layoutWidth, layoutHeight, layoutColor, pageBackgroundColor } = settings


    const [windowWidth, setWindowWidth] = useState<number>(layoutWidth)

    useEffect(() => {
        if (typeof window !== "undefined") {
            setWindowWidth(window.innerWidth)
        }
    }, [])

    const autoWidth = windowWidth < layoutWidth || configAutoWidth

    // Cập nhật kích thước cửa sổ khi thay đổi
    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth)
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    // Thiết lập layout cho ResponsiveGridLayout
    const layout: Layout[] = components.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10),
        h: Math.round(comp.h * 10),
    }))

    // Tạo đối tượng layouts cho các breakpoint khác nhau
    const generateLayouts = (baseLayout: Layout[]): Layouts => {
        const breakpoints = { lg: 1200, md: 768, xs: 0 }
        const cols = { lg: 12, md: 8, xs: 4 }

        const layouts: Layouts = {}

        Object.keys(breakpoints).forEach((breakpoint) => {
            layouts[breakpoint] = baseLayout.map((item) => ({
                ...item,
                // Bạn có thể điều chỉnh lại kích thước hoặc vị trí cho từng breakpoint nếu cần
                // Ví dụ: item.w = Math.round(item.w / 2)
            }))
        })

        return layouts
    }

    const layouts = generateLayouts(layout)

    const layoutWidthBySetting = autoWidth ? windowWidth : layoutWidth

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
                <ResponsiveGridLayout
                    className="layout"
                    layouts={layouts}
                    breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                    cols={{ lg: 120, md: 100, sm: 80, xs: 60, xxs: 40 }}
                    rowHeight={3}
                    width={layoutWidthBySetting}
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
                </ResponsiveGridLayout>
            </div>
        </div>
    )
}

export default Preview
