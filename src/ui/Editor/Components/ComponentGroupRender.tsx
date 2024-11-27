import GridLayout from "react-grid-layout";
import React from "react";
import { ComponentOption, ComponentType, GroupItemData } from "@/types/layout";
import {
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_SM_WIDTH,
  DEFAULT_STEP_SCALE,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";
import { PageOption } from "@/types/page";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";
import { useActiveViewStore } from "@/stores/useActiveViewStore";

type GroupRenderProps = {
  component: ComponentType;
  pageOptions: PageOption[];
  baseCDNUrl?: string;
  isEditMode?: boolean;
  componentOptions?: ComponentOption[];
  isPreview?: boolean;
};
export default function ComponentGroupRender({
  pageOptions,
  component,
  baseCDNUrl,
  isEditMode = false,
  isPreview = false,
}: GroupRenderProps) {
  const { data } = component;
  const { data: currentLayout, layout: fixedLayout } = data as GroupItemData;
  const { x: parentX, y: parentY } = fixedLayout;
  const layout = currentLayout.map((comp) => ({
    i: comp.layout.i,
    x: comp.layout.x - parentX,
    y: comp.layout.y - parentY,
    w: Math.round(comp.layout.w * DEFAULT_STEP_SCALE),
    h: Math.round(comp.layout.h * DEFAULT_STEP_SCALE),
  }));

  const activeView = useActiveViewStore((state) => state.activeView);

  const layoutWidthComputed =
    activeView === "desktop"
      ? DEFAULT_LG_WIDTH
      : activeView === "tablet"
        ? DEFAULT_SM_WIDTH
        : DEFAULT_XS_WIDTH;

  return (
    <GridLayout
      className="layout"
      layout={layout}
      cols={DEFAULT_COLS}
      rowHeight={DEFAULT_ROWS_HEIGHT}
      width={layoutWidthComputed}
      isResizable={false}
      isDraggable={false}
      compactType={null}
      margin={[0, 0]}
      containerPadding={[0, 0]}
      allowOverlap={true}
      autoSize={false}
      useCSSTransforms={true}
    >
      {currentLayout.map((comp) => (
        <div key={comp.id}>
          <ComponentRenderer
            component={comp}
            pageOptions={pageOptions}
            baseCDNUrl={baseCDNUrl}
            isEditMode={isEditMode}
            isPreview={isPreview}
          />
        </div>
      ))}
    </GridLayout>
  );
}
