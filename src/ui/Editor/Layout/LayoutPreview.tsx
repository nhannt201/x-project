'use client';
import React, { useState, useEffect } from 'react';
import GridLayout from 'react-grid-layout';
import { LayoutResponsive } from '@/types/layout';
import useGridSettings from '@/hooks/useGridSettings';
import { Page } from '@/types/page';
import ComponentRenderer from '../Components/ComponentRenderer';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import useMediaQuery from '@mui/material/useMediaQuery';
import useWindowSize from '@/hooks/useWindowSize'; // Import custom hook

const DEFAULT_SM_WIDTH_PREVIEW = 870;
const DEFAULT_XS_WIDTH_PREVIEW = 450;

type PreviewProps = {
    components: LayoutResponsive;
    pageData: Page;
}

const Preview: React.FC<PreviewProps> = ({ components, pageData }) => {
    const { settings, pageSetting } = useGridSettings(pageData);
    const { autoWidth: configAutoWidth, layoutWidth, layoutHeight, layoutColor, pageBackgroundColor } = settings;

    // Sử dụng useMediaQuery với noSsr: true để tránh lỗi hydration
    const isMobile = useMediaQuery(`(max-width:${DEFAULT_XS_WIDTH_PREVIEW}px)`, { noSsr: true });
    const isTablet = useMediaQuery(`(max-width:${DEFAULT_SM_WIDTH_PREVIEW}px)`, { noSsr: true }) && !isMobile;

    // Lấy kích thước cửa sổ
    const { width: windowWidth } = useWindowSize();

    // Thêm state để kiểm tra khi nào component đã mount
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Xác định loại thiết bị
    const deviceType = isMobile ? 'xs' : isTablet ? 'sm' : 'lg';

    // Lấy layout và components tương ứng với loại thiết bị
    const currentLayout = components[deviceType] || [];
    const layout = currentLayout.map((comp) => ({
        i: comp.id.toString(),
        x: comp.x,
        y: comp.y,
        w: Math.round(comp.w * 10),
        h: Math.round(comp.h * 10),
    }));

    // Tính toán chiều rộng layout chỉ khi component đã mount
    let layoutWidthBySetting = layoutWidth;
    if (isMounted) {
        const shouldAutoWidth = isMobile || isTablet || (windowWidth !== undefined && windowWidth < layoutWidth);
        const autoWidth = shouldAutoWidth || configAutoWidth;
        layoutWidthBySetting = autoWidth ? (windowWidth || layoutWidth) : layoutWidth;
    }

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
                    height: `${layoutHeight}px`,
                }}
            >
                {/* Chỉ render GridLayout khi component đã mount để tránh hydration mismatch */}
                {isMounted && (
                    <GridLayout
                        className="layout"
                        layout={layout}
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
                        {currentLayout.map((comp) => (
                            <div key={comp.id}>
                                <ComponentRenderer component={comp} isHiddenOverflow={!(isTablet || isMobile)} />
                            </div>
                        ))}
                    </GridLayout>
                )}
            </div>
        </div>
    );
}

export default Preview;
