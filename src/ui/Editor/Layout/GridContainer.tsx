"use client";

import RGL, { WidthProvider, Layout } from "react-grid-layout";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import React, { useState } from "react";
import _forEach from "lodash/forEach";
import _round from "lodash/round";
import "@/styles/editor/gridLayout.css";
import "@/styles/editor/customResize.css";
import { usePageStore } from "@/stores/usePageStore";
import { useActiveViewStore } from "@/stores/useActiveViewStore";
import { useZoomStore } from "@/stores/useZoomStore";

const GridLayout = WidthProvider(RGL);

interface GridContainerProps {
  isPreview: boolean;
  handleBgContext: (e: React.MouseEvent) => void;
  handleBackgroundClick: (e: React.MouseEvent) => void;
  gridRef: React.RefObject<HTMLDivElement>;
  layoutWidthComputed: number;
  layoutHeight: number;
  transformScale: number;
  layoutRef: React.RefObject<HTMLDivElement>;
  layout: Layout[];
  maxRows: number;
  onLayoutChange: (layout: Layout[]) => void;
  onDrop: (layout: Layout[], layoutItem: Layout, _event: DragEvent) => void;
  onDragStart: () => void;
  onDragStop: (layout: Layout[]) => void;
  children: React.ReactNode;
}

function GridContainer({
  isPreview,
  handleBgContext,
  handleBackgroundClick,
  gridRef,
  layoutWidthComputed,
  layoutHeight,
  transformScale,
  layoutRef,
  layout,
  maxRows,
  onLayoutChange,
  onDrop,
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
    x: number;
    y: number;
    midX: number;
    midY: number;
    right: number;
    bottom: number;
  }>(defaultHighlight);

  const zoom = useZoomStore((state) => state.zoom);
  const {
    margins,
    backgroundColor: layoutColor,
    font,
  } = usePageStore((state) => state.config);
  const activeView = useActiveViewStore((state) => state.activeView);
  const currentMargins = margins[activeView];

  const [showMargins] = useState<boolean>(true); // Luôn hiển thị margins

  // Tính toán kích thước nội dung
  const contentWidth = layoutWidthComputed;
  const contentHeight = layoutHeight;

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
    const newHighlightLine = {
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

        // ** Căn lề trên **
        if (_round(Math.abs(currentY - targetY), 2) < 0.5) {
          newHighlightLine.y = targetY;
        }

        // ** Căn lề dưới **
        if (
          _round(
            Math.abs(currentY + currentHeight - (targetY + targetHeight)),
            2,
          ) < 0.5
        ) {
          newHighlightLine.bottom = targetY + targetHeight;
        }

        // ** Căn lề trái **
        if (_round(Math.abs(currentX - targetX), 2) < 0.5) {
          newHighlightLine.x = targetX;
        }

        // ** Căn lề phải **
        if (
          _round(
            Math.abs(currentX + currentWidth - (targetX + targetWidth)),
            2,
          ) < 0.5
        ) {
          newHighlightLine.right = targetX + targetWidth;
        }

        // ** Căn giữa theo chiều dọc (X center) **
        const currentMidX = currentX + currentWidth / 2;
        const targetMidX = targetX + targetWidth / 2;
        if (_round(Math.abs(currentMidX - targetMidX), 2) < 0.5) {
          newHighlightLine.midX = targetMidX;
        }

        // ** Căn giữa theo chiều ngang (Y center) **
        const currentMidY = currentY + currentHeight / 2;
        const targetMidY = targetY + targetHeight / 2;
        if (_round(Math.abs(currentMidY - targetMidY), 2) < 0.5) {
          newHighlightLine.midY = targetMidY;
        }
      }
    });

    // Kiểm tra căn lề với margins nếu margins được bật và không ở chế độ xem trước
    if (showMargins && !isPreview) {
      // Căn lề với margin trái
      if (_round(Math.abs(currentX - 0), 2) < 0.5) {
        newHighlightLine.x = 0;
      }
      // Căn lề với margin phải
      if (_round(Math.abs(currentX + currentWidth - DEFAULT_COLS), 2) < 0.5) {
        newHighlightLine.right = DEFAULT_COLS;
      }
      // Căn lề với margin trên
      if (_round(Math.abs(currentY - 0), 2) < 0.5) {
        newHighlightLine.y = 0;
      }
      // Căn lề với margin dưới
      if (
        _round(Math.abs(currentY + currentHeight - DEFAULT_ROWS_HEIGHT), 2) <
        0.5
      ) {
        newHighlightLine.bottom = DEFAULT_ROWS_HEIGHT;
      }
    }

    setHighlightLine(newHighlightLine);
  };

  const handleDragStopOrResizeStop = () => {
    setHighlightLine(defaultHighlight);
  };

  // Hàm để render các đường highlight
  const renderHighlightLines = () => {
    const lines = [];

    if (highlightLine.x !== -1) {
      lines.push(
        <div
          key="highlight-x"
          style={{
            position: "absolute",
            left: `${(highlightLine.x * layoutWidthComputed) / DEFAULT_COLS}px`,
            top: 0,
            width: "2px",
            height: "100%",
            backgroundColor: "rgb(59 130 246)",
            pointerEvents: "none",
            zIndex: 10, // Đảm bảo z-index cao
          }}
        />,
      );
    }
    if (highlightLine.right !== -1) {
      lines.push(
        <div
          key="highlight-right"
          style={{
            position: "absolute",
            left: `${(highlightLine.right * layoutWidthComputed) / DEFAULT_COLS}px`,
            top: 0,
            width: "2px",
            height: "100%",
            backgroundColor: "rgb(59 130 246)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />,
      );
    }
    if (highlightLine.y !== -1) {
      lines.push(
        <div
          key="highlight-y"
          style={{
            position: "absolute",
            top: `${highlightLine.y * DEFAULT_ROWS_HEIGHT}px`,
            left: 0,
            width: "100%",
            height: "2px",
            backgroundColor: "rgb(59 130 246)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />,
      );
    }
    if (highlightLine.bottom !== -1) {
      lines.push(
        <div
          key="highlight-bottom"
          style={{
            position: "absolute",
            top: `${highlightLine.bottom * DEFAULT_ROWS_HEIGHT}px`,
            left: 0,
            width: "100%",
            height: "2px",
            backgroundColor: "rgb(59 130 246)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />,
      );
    }
    if (highlightLine.midX !== -1) {
      lines.push(
        <div
          key="highlight-midX"
          style={{
            position: "absolute",
            left: `${(highlightLine.midX * layoutWidthComputed) / DEFAULT_COLS}px`,
            top: 0,
            width: "2px",
            height: "100%",
            backgroundColor: "rgb(37 99 235)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />,
      );
    }
    if (highlightLine.midY !== -1) {
      lines.push(
        <div
          key="highlight-midY"
          style={{
            position: "absolute",
            top: `${highlightLine.midY * DEFAULT_ROWS_HEIGHT}px`,
            left: 0,
            width: "100%",
            height: "2px",
            backgroundColor: "rgb(37 99 235)",
            pointerEvents: "none",
            zIndex: 10,
          }}
        />,
      );
    }

    return lines;
  };

  return (
    <div
      className={`flex-1 overflow-auto relative mr-12 bg-gray-200 layout-editor-detect font-${
        font || "sans"
      }`}
      onClick={handleBackgroundClick}
      onContextMenu={handleBgContext}
      ref={gridRef}
    >
      {/* Không còn các nút điều khiển margins */}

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
        {/* Hiển Thị Margins chỉ khi margins được bật và không ở chế độ xem trước */}
        {showMargins && !isPreview && (
          <>
            {/* Top Margin */}
            <div
              className="absolute"
              style={{
                top: 0,
                left: 0,
                width: "100%",
                height: `${currentMargins.top}px`,
                borderTop: "2px dashed #3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                pointerEvents: "none",
                zIndex: 5, // Đảm bảo margins có z-index thấp hơn highlight
              }}
            />
            {/* Right Margin */}
            <div
              className="absolute"
              style={{
                top: 0,
                right: 0,
                width: `${currentMargins.right}px`,
                height: "100%",
                borderRight: "2px dashed #3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                pointerEvents: "none",
                zIndex: 5,
              }}
            />
            {/* Bottom Margin */}
            <div
              className="absolute"
              style={{
                bottom: 0,
                left: 0,
                width: "100%",
                height: `${currentMargins.bottom}px`,
                borderBottom: "2px dashed #3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                pointerEvents: "none",
                zIndex: 5,
              }}
            />
            {/* Left Margin */}
            <div
              className="absolute"
              style={{
                top: 0,
                left: 0,
                width: `${currentMargins.left}px`,
                height: "100%",
                borderLeft: "2px dashed #3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                pointerEvents: "none",
                zIndex: 5,
              }}
            />
          </>
        )}

        {/* Render GridLayout trước các đường highlight */}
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
          resizeHandles={["sw", "nw", "se", "ne", "n", "e", "w", "s"]}
          preventCollision={false}
          useCSSTransforms={true}
          isResizable={!isPreview}
          isDraggable={!isPreview}
          isBounded={true}
        >
          {children}
        </GridLayout>

        {/* Render các đường highlight sau GridLayout để đảm bảo chúng nằm trên cùng */}
        {renderHighlightLines()}
      </div>
    </div>
  );
}

export default React.memo(GridContainer);
