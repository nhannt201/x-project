"use client";

import React, { useState, useEffect } from "react";
import GridLayout from "react-grid-layout";
import { LayoutResponsive } from "@/types/layout";
import { Page, PageOption } from "@/types/page";
import "react-resizable/css/styles.css";
import "../../Styles/gridLayout.css";
import "../../Styles/effect.css";
import useMediaQuery from "@mui/material/useMediaQuery";
import useWindowSize from "@/hooks/useWindowSize";
import {
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_SM_WIDTH,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";

import ComponentGroupRender from "@/ui/Editor/Components/ComponentGroupRender";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";

const LayoutPublishFooter = dynamic(
  () => import("@/ui/Editor/Layout/LayoutPublish/Footer"),
  {
    loading: () => <LoadingFullSize />,
    ssr: false,
  },
);

// const ComponentGroupRender = dynamic(
//   () => import("@/ui/Editor/Components/ComponentGroupRender"),
//   {
//     loading: () => <LoadingFullSize />,
//     ssr: true,
//   },
// );
// const ComponentRenderer = dynamic(
//   () => import("@/ui/Editor/Components/ComponentRenderer"),
//   {
//     loading: () => <LoadingFullSize />,
//     ssr: true,
//   },
// );

const DEFAULT_SM_WIDTH_DETECT = 1024;
const DEFAULT_XS_WIDTH_DETECT = 600;

type PreviewProps = {
  components: LayoutResponsive;
  pageData: Page;
  pageOptions: PageOption[];
  baseCDNUrl: string;
};

const LayoutPublish: React.FC<PreviewProps> = ({
  components,
  pageData,
  pageOptions,
  baseCDNUrl,
}) => {
  const {
    height: layoutHeight,
    backgroundColor: layoutColor,
    font: layoutFont,
  } = pageData.config;

  // State để xác định khi nào component đã mount
  const [isMounted, setIsMounted] = useState(false);

  // Sử dụng hook đã cập nhật để lấy kích thước cửa sổ và devicePixelRatio
  const { width: windowWidth = DEFAULT_LG_WIDTH, devicePixelRatio } =
    useWindowSize();

  // State để lưu devicePixelRatio ban đầu
  const [initialDevicePixelRatio, setInitialDevicePixelRatio] = useState(1);

  useEffect(() => {
    setIsMounted(true);
    setInitialDevicePixelRatio(window.devicePixelRatio);
  }, []);

  // Tính toán tỉ lệ zoom dựa trên devicePixelRatio
  const zoomLevel = devicePixelRatio / initialDevicePixelRatio;

  // Sử dụng useMediaQuery với noSsr để tránh lỗi hydration
  const isMobile = useMediaQuery(`(max-width:${DEFAULT_XS_WIDTH_DETECT}px)`, {
    noSsr: true,
  });
  const isTablet =
    useMediaQuery(`(max-width:${DEFAULT_SM_WIDTH_DETECT}px)`, {
      noSsr: true,
    }) && !isMobile;

  // Xác định loại thiết bị
  const deviceType = isMobile ? "xs" : isTablet ? "sm" : "lg";

  // Lấy layout và components tương ứng với loại thiết bị
  const currentLayout = components[deviceType] || [];
  const layout = currentLayout.map((comp) => ({
    i: comp.layout.i,
    x: comp.layout.x,
    y: comp.layout.y,
    w: Math.round(comp.layout.w * 10),
    h: Math.round(comp.layout.h * 10),
  }));

  const layoutWidthByDevice = isMobile
    ? DEFAULT_XS_WIDTH
    : isTablet
      ? DEFAULT_SM_WIDTH
      : DEFAULT_LG_WIDTH;

  // Tính toán tỉ lệ scale dựa trên windowWidth và zoomLevel
  const scale = (windowWidth / layoutWidthByDevice) * zoomLevel;

  return (
    <>
      <div
        className={`flex-1 overflow-hidden relative font-${layoutFont ?? "sans"}`}
      >
        {/* Chỉ render layout sau khi component đã mount để tránh hydration issues */}
        {isMounted && (
          <div
            className="mx-auto relative"
            style={{
              backgroundColor: layoutColor,
              width: `${layoutWidthByDevice}px`,
              height: `${layoutHeight}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top center",
            }}
          >
            <GridLayout
              className="layout"
              layout={layout}
              cols={DEFAULT_COLS}
              rowHeight={DEFAULT_ROWS_HEIGHT}
              width={layoutWidthByDevice}
              isResizable={false}
              isDraggable={false}
              compactType={null} // Cho phép grid items đè lên nhau
              margin={[0, 0]} // Không có margin giữa các items
              containerPadding={[0, 0]}
              allowOverlap={true}
              autoSize={false}
              useCSSTransforms={true}
            >
              {currentLayout.map((comp) => (
                <div key={comp.id}>
                  {comp.type === "group" ? (
                    <ComponentGroupRender
                      component={comp}
                      pageOptions={pageOptions}
                      baseCDNUrl={baseCDNUrl}
                    />
                  ) : (
                    <ComponentRenderer
                      component={comp}
                      pageOptions={pageOptions}
                      baseCDNUrl={baseCDNUrl}
                    />
                  )}
                </div>
              ))}
            </GridLayout>
          </div>
        )}
      </div>

      <LayoutPublishFooter pageBgColor={layoutColor} />
    </>
  );
};

export default LayoutPublish;
