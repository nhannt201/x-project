"use client";

import RGL, { WidthProvider, Layout } from "react-grid-layout";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import React, { useState } from "react";
import _forEach from "lodash/forEach";
import _round from "lodash/round";
import "@/styles/editor/gridLayout.css";
import "@/styles/editor/customResize.css";

const GridLayout = WidthProvider(RGL);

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
  children: React.ReactNode;
}

function GridContainer({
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
  children,
}: GridContainerProps) {
  const defaultHighlight = {
    x: -1,
    y: -1,
    midX: -1,
    midY: -1,
    right: -1,
    bottom: -1,
  };
  const [highlightLine, setHighlightLine] = useState<{
    x: number; // Left line
    y: number; // Top line
    midX: number; // Middle vertical line (X center)
    midY: number; // Middle horizontal line (Y center)
    right: number; // Right line
    bottom: number; // Bottom line
  }>(defaultHighlight);

  const handleDragOrResize = (
    layout: Layout[],
    oldItem: Layout,
    newItem: Layout,
  ) => {
    const {
      x: currentX,
      y: currentY,
      w: currentWidth,
      h: currentHeight,
    } = newItem;

    // Khởi tạo các giá trị mặc định là null
    const topLine = -1;
    const bottomLine = -1;
    const leftLine = -1;
    const rightLine = -1;
    const middleLineX = -1;
    const middleLineY = -1;

    // Tạo một đối tượng để lưu trữ các giá trị cần update
    const highlightLine = {
      x: leftLine,
      y: topLine,
      midX: middleLineX,
      midY: middleLineY,
      right: rightLine,
      bottom: bottomLine,
    };

    _forEach(layout, (item) => {
      if (item.i !== newItem.i) {
        const {
          x: targetX,
          y: targetY,
          w: targetWidth,
          h: targetHeight,
        } = item;

        // ** Top Line Alignment **
        if (_round(Math.abs(currentY - targetY), 2) < 0.5) {
          highlightLine.y = targetY;
        }

        // ** Bottom Line Alignment **
        if (
          _round(
            Math.abs(currentY + currentHeight - (targetY + targetHeight)),
            2,
          ) < 0.5
        ) {
          highlightLine.bottom = targetY + targetHeight;
        }

        // ** Left Line Alignment **
        if (_round(Math.abs(currentX - targetX), 2) < 0.5) {
          highlightLine.x = targetX;
        }

        // ** Right Line Alignment **
        if (
          _round(
            Math.abs(currentX + currentWidth - (targetX + targetWidth)),
            2,
          ) < 0.5
        ) {
          highlightLine.right = targetX + targetWidth;
        }

        // ** Middle Vertical Alignment (X center) **
        const currentMidX = currentX + currentWidth / 2;
        const targetMidX = targetX + targetWidth / 2;
        if (_round(Math.abs(currentMidX - targetMidX), 2) < 0.5) {
          highlightLine.midX = targetMidX;
        }

        // ** Middle Horizontal Alignment (Y center) **
        const currentMidY = currentY + currentHeight / 2;
        const targetMidY = targetY + targetHeight / 2;
        if (_round(Math.abs(currentMidY - targetMidY), 2) < 0.5) {
          highlightLine.midY = targetMidY;
        }
      }
    });

    setHighlightLine(highlightLine);
  };

  const handleDragStopOrResizeStop = () => {
    setHighlightLine(defaultHighlight);
  };

  return (
    <div
      className={`flex-1 overflow-auto relative mr-12 bg-gray-200 layout-editor-detect font-${font || "sans"}`}
      onClick={handleBackgroundClick}
      onContextMenu={handleBgContext}
      ref={gridRef}
    >
      <div
        id="detect-export-media"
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
        {/* Highlight Lines */}
        {highlightLine.x !== -1 && (
          <div
            style={{
              position: "absolute",
              left: `${(highlightLine.x * layoutWidthComputed) / DEFAULT_COLS}px`,
              top: 0,
              width: "2px",
              height: "100%",
              backgroundColor: "rgb(59 130 246)",
            }}
          />
        )}
        {highlightLine.right !== -1 && (
          <div
            style={{
              position: "absolute",
              left: `${(highlightLine.right * layoutWidthComputed) / DEFAULT_COLS}px`,
              top: 0,
              width: "2px",
              height: "100%",
              backgroundColor: "rgb(59 130 246)",
            }}
          />
        )}
        {highlightLine.y !== -1 && (
          <div
            style={{
              position: "absolute",
              top: `${highlightLine.y * DEFAULT_ROWS_HEIGHT}px`,
              left: 0,
              width: "100%",
              height: "2px",
              backgroundColor: "rgb(59 130 246)",
            }}
          />
        )}
        {highlightLine.bottom !== -1 && (
          <div
            style={{
              position: "absolute",
              top: `${highlightLine.bottom * DEFAULT_ROWS_HEIGHT}px`,
              left: 0,
              width: "100%",
              height: "2px",
              backgroundColor: "rgb(59 130 246)",
            }}
          />
        )}
        {highlightLine.midX !== -1 && (
          <div
            style={{
              position: "absolute",
              left: `${(highlightLine.midX * layoutWidthComputed) / DEFAULT_COLS}px`,
              top: 0,
              width: "2px",
              height: "100%",
              backgroundColor: "rgb(37 99 235)",
            }}
          />
        )}
        {highlightLine.midY !== -1 && (
          <div
            style={{
              position: "absolute",
              top: `${highlightLine.midY * DEFAULT_ROWS_HEIGHT}px`,
              left: 0,
              width: "100%",
              height: "2px",
              backgroundColor: "rgb(37 99 235)",
            }}
          />
        )}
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
          onDrag={handleDragOrResize}
          onDragStop={(layout) => {
            onDragStop(layout);
            handleDragStopOrResizeStop();
          }}
          onResize={handleDragOrResize}
          onResizeStop={handleDragStopOrResizeStop}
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

export default React.memo(GridContainer);
