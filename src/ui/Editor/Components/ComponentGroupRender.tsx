import GridLayout from "react-grid-layout";
import React from "react";
import { ComponentType, GroupItemData } from "@/types/layout";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import { PageOption } from "@/types/page";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";

type GroupRenderProps = {
  component: ComponentType;
  pageOptions: PageOption[];
  isEditMode?: boolean;
};
export default function ComponentGroupRender({
  pageOptions,
  component,
  isEditMode = false,
}: GroupRenderProps) {
  const { data } = component;
  const { data: currentLayout, layout: fixedLayout } = data as GroupItemData;
  const { x: parentX, y: parentY } = fixedLayout;
  const layout = currentLayout.map((comp) => ({
    i: comp.layout.i,
    x: comp.layout.x - parentX,
    y: comp.layout.y - parentY,
    w: Math.round(comp.layout.w * 10),
    h: Math.round(comp.layout.h * 10),
  }));
  return (
    <GridLayout
      className="layout"
      layout={layout}
      cols={DEFAULT_COLS}
      rowHeight={DEFAULT_ROWS_HEIGHT}
      width={1200}
      isResizable={false}
      isDraggable={false}
      compactType={null}
      transformScale={1}
      margin={[0, 0]}
      containerPadding={[0, 0]}
      allowOverlap={true}
      autoSize={false}
      useCSSTransforms={true}
    >
      {currentLayout.map((comp) => (
        <div key={comp.id}>
          {comp.type === "group" ? (
            <ComponentGroupRender
              pageOptions={pageOptions}
              component={comp}
              isEditMode={isEditMode}
            />
          ) : (
            <ComponentRenderer
              component={comp}
              pageOptions={pageOptions}
              isEditMode={isEditMode}
            />
          )}
        </div>
      ))}
    </GridLayout>
  );
}
