import React from "react";
import { ComponentOption, ComponentType, GroupItemData } from "@/types/layout";
import {
  DEFAULT_COLS,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_STEP_SCALE,
} from "@/utils/constant";
import { PageOption } from "@/types/page";
import ComponentRenderer from "@/ui/Components/ComponentRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import { useGroupItemStore } from "@/stores/useGroupItemStore";
import styled from "styled-components";

const ComponentRendererLazy = dynamic(
  () => import("@/ui/Components/ComponentRenderer"),
  {
    loading: () => <LoadingFullSize />,
    ssr: false,
  },
);

type GroupRenderProps = {
  component: ComponentType;
  pageOptions: PageOption[];
  baseCDNUrl?: string;
  isEditMode?: boolean;
  componentOptions?: ComponentOption[];
  isPreview?: boolean;
  isMobile: boolean;
  isTablet: boolean;
};

// Styled Components
const GroupContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== "layoutWidth",
})<{ layoutWidth: number }>`
  position: relative;
  width: ${({ layoutWidth }) => layoutWidth}px;
`;

const GroupItem = styled.div.withConfig({
  shouldForwardProp: (prop) =>
    !["itemWidth", "itemHeight", "translateX", "translateY"].includes(
      prop as string,
    ),
})<{
  itemWidth: number;
  itemHeight: number;
  translateX: number;
  translateY: number;
}>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${({ itemWidth }) => itemWidth}px;
  height: ${({ itemHeight }) => itemHeight}px;
  transform: translate(
    ${({ translateX, translateY }) => `${translateX}px, ${translateY}px`}
  );
`;

const ComponentGroupRender: React.FC<GroupRenderProps> = ({
  pageOptions,
  component,
  baseCDNUrl,
  isEditMode = false,
  isPreview = false,
  isMobile = false,
  isTablet = false,
}) => {
  const layoutWidth = useGroupItemStore((state) => state.layoutWidth);
  const { data } = component;
  const { data: currentLayout, layout: fixedLayout } = data as GroupItemData;
  const { x: parentX, y: parentY } = fixedLayout;

  const colWidth = layoutWidth / DEFAULT_COLS;
  const rowHeight = DEFAULT_ROWS_HEIGHT;

  const Render = isEditMode ? ComponentRendererLazy : ComponentRenderer;

  const GroupLayout = (
    <GroupContainer layoutWidth={layoutWidth}>
      {currentLayout.map((comp) => {
        const itemWidth = colWidth * comp.layout.w * DEFAULT_STEP_SCALE;
        const itemHeight = rowHeight * comp.layout.h * DEFAULT_STEP_SCALE;
        const translateX = (comp.layout.x - parentX) * colWidth;
        const translateY = (comp.layout.y - parentY) * rowHeight;

        return (
          <GroupItem
            key={comp.id}
            itemWidth={itemWidth}
            itemHeight={itemHeight}
            translateX={translateX}
            translateY={translateY}
            id={comp.layout.i}
          >
            <Render
              component={comp}
              pageOptions={pageOptions}
              baseCDNUrl={baseCDNUrl}
              isEditMode={isEditMode}
              isPreview={isPreview}
              isMobile={isMobile}
              isTablet={isTablet}
            />
          </GroupItem>
        );
      })}
    </GroupContainer>
  );

  return component.sectionId ? (
    <div key={component.id} id={`${component.sectionId}`}>
      {GroupLayout}
    </div>
  ) : (
    GroupLayout
  );
};

const areEqual = (prevProps: GroupRenderProps, nextProps: GroupRenderProps) => {
  if (
    prevProps.pageOptions !== nextProps.pageOptions ||
    prevProps.baseCDNUrl !== nextProps.baseCDNUrl ||
    prevProps.isEditMode !== nextProps.isEditMode ||
    prevProps.isPreview !== nextProps.isPreview
  ) {
    return false;
  }

  return prevProps.component.data === nextProps.component.data;
};

export default React.memo(ComponentGroupRender, areEqual);
