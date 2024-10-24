'use client'
import React, { useEffect, useState } from 'react'
import GridLayout, { Responsive, WidthProvider, Layout } from 'react-grid-layout'
import { ComponentType, LayoutResponsive } from '@/types/layout'
import useGridSettings from '@/hooks/useGridSettings'
import { Page } from '@/types/page'
import ComponentRenderer from '../Components/ComponentRenderer'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

// Sử dụng WidthProvider để tự động cung cấp chiều rộng cho Responsive
// const ResponsiveGridLayout = WidthProvider(Responsive)

const DEFAULT_SM_WIDTH = 770;
const DEFAULT_XS_WIDTH = 430;

type PreviewProps = {
    components: LayoutResponsive;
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

    const isTablet = windowWidth < DEFAULT_SM_WIDTH
    const isMobile = windowWidth < DEFAULT_XS_WIDTH


    const shouldAutoWidth = windowWidth < layoutWidth || isMobile || isTablet

    const autoWidth = shouldAutoWidth || configAutoWidth


    // Cập nhật kích thước cửa sổ khi thay đổi
    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth)
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    const generateLayouts = () => {
        const convertLayout = (componentLayout: ComponentType[]) => (componentLayout.map((comp) => ({
            i: comp.id.toString(),
            x: comp.x,
            y: comp.y,
            w: Math.round(comp.w * 10),
            h: Math.round(comp.h * 10),
        })))

        const desktopLayout = convertLayout(components.lg)
        const tabletLayout = convertLayout(components.sm)
        const mobileLayout = convertLayout(components.xs)
        return {
            lg: desktopLayout,
            sm: tabletLayout,
            xs: mobileLayout,

        }
    }

    const layouts = generateLayouts()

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
                <GridLayout
                    className="layout"
                    layout={isMobile ? layouts.xs : isTablet ? layouts.sm : layouts.lg}
                    cols={120}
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
                    {(isMobile ? components.xs : isTablet ? components.sm : components.lg).map((comp) => (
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
