"use client";

import GridLayout, { Layout } from "react-grid-layout";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import React from "react";
import { useCommonState } from "@/stores/useCommonState";

interface GridContainerProps {
  font?: string;
  isPreview: boolean;
  handleBgContext: (e: React.MouseEvent) => void;
  handleBackgroundClick: (e: React.MouseEvent) => void;
  gridRef: React.RefObject<HTMLDivElement>;
  layoutWidthComputed: number;
  layoutHeight: number;
  layoutColor: string;
  transformScale: number;
  layoutRef: React.RefObject<HTMLDivElement>;
  layout: Layout[];
  maxRows: number;
  onLayoutChange: (layout: Layout[]) => void;
  onDrop: (layout: Layout[], layoutItem: Layout, _event: DragEvent) => void;
  zoom: number;
  onDragStart: () => void;
  onDragStop: (layout: Layout[]) => void;
  onResizeStop: () => void;
  children: React.ReactNode;
}

export default function GridContainer({
  font,
  isPreview,
  handleBgContext,
  handleBackgroundClick,
  gridRef,
  layoutWidthComputed,
  layoutHeight,
  layoutColor,
  transformScale,
  layoutRef,
  layout,
  maxRows,
  onLayoutChange,
  onDrop,
  zoom,
  onDragStart,
  onDragStop,
  onResizeStop,
  children,
}: GridContainerProps) {
  const setShowPopup = useCommonState((state) => state.setShowPopup);

  return (
    <div
      className={`flex-1 overflow-auto relative mr-12 bg-gray-200 layout-editor-detect font-${font || "sans"}`}
      onClick={handleBackgroundClick}
      onContextMenu={handleBgContext}
      ref={gridRef}
      onPointerLeave={() => {
        setShowPopup(true);
      }}
      onPointerEnter={() => {
        setShowPopup(false);
      }}
    >
      <div
        className={`mx-auto relative ${isPreview ? "" : "m-8"}`}
        style={{
          width: `${layoutWidthComputed}px`,
          height: `${layoutHeight}px`,
          backgroundColor: layoutColor,
          transform: `scale(${transformScale})`,
          transformOrigin: "top center",
          transition: "transform 0.2s ease",
        }}
        ref={layoutRef}
      >
        <GridLayout
          className="layout h-full"
          layout={layout}
          cols={DEFAULT_COLS}
          rowHeight={DEFAULT_ROWS_HEIGHT}
          width={layoutWidthComputed}
          maxRows={maxRows}
          onLayoutChange={onLayoutChange}
          isDroppable={true}
          onDrop={onDrop}
          transformScale={zoom}
          onDragStart={onDragStart}
          onDragStop={onDragStop}
          onResizeStop={onResizeStop}
          compactType={null}
          margin={[0, 0]}
          containerPadding={[0, 0]}
          allowOverlap={true}
          autoSize={false}
          resizeHandles={["sw", "nw", "se", "ne"]}
          preventCollision={false}
          useCSSTransforms={true}
          isResizable={!isPreview}
          isDraggable={!isPreview}
          isBounded={true}
        >
          {children}
        </GridLayout>
      </div>
    </div>
  );
}
