"use client";

import React, { useEffect } from "react";
import GridLayout from "react-grid-layout";
import { ComponentType } from "@/types/layout";
import { PageOption } from "@/types/page";

import {
  DEFAULT_COLS,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_STEP_SCALE,
} from "@/utils/constant";

import ComponentRenderer from "@/ui/Components/ComponentRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import { PageSettings } from "@/types/settings";
import { decryptHook } from "@/utils/clientEncryption";
import { LayoutPublishWrapper } from "@/styles/publish/styled";
import { usePathname } from "next/navigation";

const LayoutPublishFooter = dynamic(() => import("@/ui/Publish/Footer"), {
  loading: () => <LoadingFullSize />,
  ssr: false,
});

type PreviewProps = {
  config: PageSettings;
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
  projectId: number;
};

const LayoutPublish = ({ data }: { data: string }) => {
  const {
    config,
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
    projectId,
  } = JSON.parse(decryptHook(data, "encode_page")) as PreviewProps;

  const pathname = usePathname();

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash.length > 0) {
      const timeout = setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 1000);

      return () => clearTimeout(timeout); // Dọn dẹp timeout nếu hash thay đổi
    }
  }, [pathname]);

  const { backgroundColor: layoutColor, font: layoutFont } = config;

  const layout = currentComponent.map((comp) => ({
    i: comp.layout.i,
    x: comp.layout.x,
    y: comp.layout.y,
    w: Math.round(comp.layout.w * DEFAULT_STEP_SCALE),
    h: Math.round(comp.layout.h * DEFAULT_STEP_SCALE),
  }));

  return (
    <>
      <div
        className={`obs flex-1 overflow-hidden relative font-${layoutFont ?? "sans"}`}
      >
        {/* Chỉ render layout sau khi component đã mount để tránh hydration issues */}
        {isMounted && (
          <div
            className="obs mx-auto relative"
            style={{
              backgroundColor: layoutColor,
              width: `${width}px`,
              height: `${Math.round(height)}px`,
              zoom: scale,
              // transform: `scale(${scale})`,
              // transformOrigin: "top center",
            }}
          >
            <LayoutPublishWrapper>
              <GridLayout
                className="obs layout"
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
            </LayoutPublishWrapper>
          </div>
        )}
      </div>

      {!isNoAds && (
        <LayoutPublishFooter pageBgColor={layoutColor} reportId={projectId} />
      )}
    </>
  );
};

export default LayoutPublish;
