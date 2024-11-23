"use client";

import React from "react";
import GridLayout from "react-grid-layout";
import { ComponentType } from "@/types/layout";
import { Page, PageOption } from "@/types/page";
import "react-resizable/css/styles.css";
import "../../Styles/gridLayout.css";
import "../../Styles/effect.css";

import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";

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

type PreviewProps = {
  pageData: Page;
  pageOptions: PageOption[];
  baseCDNUrl: string;
  currentComponent: ComponentType[];
  isMounted: boolean;
  height: number;
  width: number;
  scale: number;
  isMobile: boolean;
  isTablet: boolean;
  isNoAds: boolean;
};

const LayoutPublish: React.FC<PreviewProps> = ({
  pageData,
  pageOptions,
  baseCDNUrl,
  currentComponent,
  isMounted,
  height,
  width,
  scale,
  isMobile,
  isTablet,
  isNoAds,
}) => {
  const { backgroundColor: layoutColor, font: layoutFont } = pageData.config;
  const layout = currentComponent.map((comp) => ({
    i: comp.layout.i,
    x: comp.layout.x,
    y: comp.layout.y,
    w: Math.round(comp.layout.w * 10),
    h: Math.round(comp.layout.h * 10),
  }));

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
              width: `${width}px`,
              height: `${height}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top center",
            }}
          >
            <GridLayout
              className="layout"
              layout={layout}
              cols={DEFAULT_COLS}
              rowHeight={DEFAULT_ROWS_HEIGHT}
              width={width}
              isResizable={false}
              isDraggable={false}
              compactType={null} // Cho phép grid items đè lên nhau
              margin={[0, 0]} // Không có margin giữa các items
              containerPadding={[0, 0]}
              allowOverlap={true}
              autoSize={false}
              useCSSTransforms={true}
            >
              {currentComponent.map((comp) => (
                <div key={comp.id}>
                  <ComponentRenderer
                    component={comp}
                    pageOptions={pageOptions}
                    baseCDNUrl={baseCDNUrl}
                    isMobile={isMobile}
                    isTablet={isTablet}
                  />
                </div>
              ))}
            </GridLayout>
          </div>
        )}
      </div>

      {!isNoAds && <LayoutPublishFooter pageBgColor={layoutColor} />}
    </>
  );
};

export default LayoutPublish;
