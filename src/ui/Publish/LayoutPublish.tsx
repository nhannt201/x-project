"use client";

import React, { useEffect } from "react";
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
import { usePathname } from "next/navigation";
import styled from "styled-components";
import { getFontClass } from "@/utils/fontUltils";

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

// Styled Components
const Wrapper = styled.div`
  flex: 1;
  overflow: hidden;
  position: relative;
`;

const InnerWrapper = styled.div.withConfig({
  shouldForwardProp: (prop) =>
    !["layoutColor", "width", "height", "scale"].includes(prop),
})<{
  layoutColor?: string;
  width: number;
  height: number;
  scale: number;
}>`
  position: relative;
  margin: 0 auto;
  background-color: ${({ layoutColor }) => layoutColor || "transparent"};
  width: ${({ width }) => width}px;
  height: ${({ height }) => Math.round(height)}px;
  zoom: ${({ scale }) => scale};
`;

const ComponentsContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
`;

const ComponentItem = styled.div.withConfig({
  shouldForwardProp: (prop) =>
    !["transformX", "transformY", "itemWidth", "itemHeight"].includes(prop),
})<{
  transformX: number;
  transformY: number;
  itemWidth: number;
  itemHeight: number;
}>`
  position: absolute;
  width: ${({ itemWidth }) => itemWidth}px;
  height: ${({ itemHeight }) => itemHeight}px;
  transform: translate(
    ${({ transformX, transformY }) => `${transformX}px, ${transformY}px`}
  );
`;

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

      return () => clearTimeout(timeout);
    }
  }, [pathname]);

  const { backgroundColor: layoutColor, font: layoutFont } = config;

  // Tính toán kích thước cho mỗi component
  const colWidth = width / DEFAULT_COLS;
  const rowHeight = DEFAULT_ROWS_HEIGHT;

  return (
    <>
      <Wrapper className={`${getFontClass(layoutFont)}`}>
        {isMounted && (
          <InnerWrapper
            layoutColor={layoutColor}
            width={width}
            height={height}
            scale={scale}
          >
            <ComponentsContainer>
              {currentComponent.map((comp) => {
                const transformY = comp.layout.y * rowHeight;
                const transformX = comp.layout.x * colWidth;
                const itemWidth = comp.layout.w * colWidth * DEFAULT_STEP_SCALE;
                const itemHeight =
                  comp.layout.h * rowHeight * DEFAULT_STEP_SCALE;
                return (
                  <ComponentItem
                    key={comp.id}
                    itemWidth={itemWidth}
                    itemHeight={itemHeight}
                    transformX={transformX}
                    transformY={transformY}
                  >
                    <ComponentRenderer
                      component={comp}
                      pageOptions={pageOptions}
                      baseCDNUrl={baseCDNUrl}
                      isMobile={isMobile}
                      isTablet={isTablet}
                    />
                  </ComponentItem>
                );
              })}
            </ComponentsContainer>
          </InnerWrapper>
        )}
      </Wrapper>
      {!isNoAds && (
        <LayoutPublishFooter pageBgColor={layoutColor} reportId={projectId} />
      )}
    </>
  );
};

export default LayoutPublish;
