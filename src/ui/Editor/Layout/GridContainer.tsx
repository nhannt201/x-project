"use client";

import RGL, { WidthProvider, Layout } from "react-grid-layout";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import React, { useState, useCallback, useEffect, useRef } from "react";
import _forEach from "lodash/forEach";
import _round from "lodash/round";
import "@/styles/editor/gridLayout.css";
import "@/styles/editor/customResize.css";
import { usePageStore } from "@/stores/usePageStore";
import { useActiveViewStore } from "@/stores/useActiveViewStore";
import { useZoomStore } from "@/stores/useZoomStore";
import throttle from "lodash/throttle";
import useKeyboardScroll from "@/hooks/useKeyboardScroll";
import HighlightLines from "@/ui/Editor/Layout/HighlightLines";
import DistanceLines from "@/ui/Editor/Layout/DistanceLines";
import Margins from "@/ui/Editor/Layout/Margins";
import GridLines from "@/ui/Editor/Layout/GridLines";
import { getFontClass } from "@/utils/fontUltils";

const GridLayout = WidthProvider(RGL);

const DISTANCE_THRESHOLD = 50;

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
  onDragStop: (layout: Layout[], oldItem: Layout, newItem: Layout) => void;
  children: React.ReactNode;
  isLeave: boolean;
}

// Định nghĩa kiểu dữ liệu cho distanceLines
type DistanceLine =
  | {
      type: "horizontal";
      distance: number;
      startX: number;
      endX: number;
      y: number;
    }
  | {
      type: "vertical";
      distance: number;
      startY: number;
      endY: number;
      x: number;
    };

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
  isLeave,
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

  const [distanceLines, setDistanceLines] = useState<DistanceLine[]>([]);

  const zoom = useZoomStore((state) => state.zoom);
  const {
    margins,
    grids,
    backgroundColor: layoutColor,
    font,
  } = usePageStore((state) => state.config);
  const showMargins = usePageStore((state) => state.showMargins);
  const showGrids = usePageStore((state) => state.showGrids);
  const activeView = useActiveViewStore((state) => state.activeView);
  const currentMargins = margins[activeView];
  const currentGrids = grids[activeView];

  // State để quản lý transformOrigin
  const [currentTransformOrigin, setCurrentTransformOrigin] =
    useState("top center");

  // useRef để lưu trữ zoom trước đó
  const prevZoomRef = useRef(zoom);

  useEffect(() => {
    if (gridRef.current) {
      const containerWidth = gridRef.current.clientWidth;
      const scaledContentWidth = layoutWidthComputed * transformScale;
      if (scaledContentWidth > containerWidth) {
        setCurrentTransformOrigin("top left");
      } else {
        setCurrentTransformOrigin("top center");
      }
    }
  }, [layoutWidthComputed, transformScale, gridRef]);

  // Effect để điều chỉnh scroll khi zoom thay đổi
  useEffect(() => {
    if (
      gridRef.current &&
      currentTransformOrigin === "top center" &&
      prevZoomRef.current !== zoom
    ) {
      const container = gridRef.current;
      const containerHeight = container.clientHeight;
      const scrollTop = container.scrollTop;

      const scaledContentHeight = layoutHeight * transformScale;
      const maxScrollTop = scaledContentHeight - containerHeight;

      // Nếu scrollTop vượt quá nội dung sau khi zoom, điều chỉnh scrollTop
      if (scrollTop > maxScrollTop) {
        container.scrollTop = Math.max(maxScrollTop, 0);
      }

      // Cập nhật prevZoomRef
      prevZoomRef.current = zoom;
    }
  }, [zoom, currentTransformOrigin, layoutHeight, transformScale, gridRef]);

  // Sử dụng useCallback và throttle để tối ưu hóa hàm xử lý kéo/thay đổi kích thước
  const handleDragOrResize = useCallback(
    throttle((layout: Layout[], oldItem: Layout, newItem: Layout) => {
      const {
        x: currentX,
        y: currentY,
        w: currentWidth,
        h: currentHeight,
      } = newItem;

      const newHighlightLine = { ...defaultHighlight };
      const newDistanceLines: DistanceLine[] = [];

      _forEach(layout, (item) => {
        if (item.i !== newItem.i) {
          const {
            x: targetX,
            y: targetY,
            w: targetWidth,
            h: targetHeight,
          } = item;

          // Tính toán vị trí pixel
          const itemLeft = (currentX * layoutWidthComputed) / DEFAULT_COLS;
          const itemRight =
            ((currentX + currentWidth) * layoutWidthComputed) / DEFAULT_COLS;
          const itemTop = currentY * DEFAULT_ROWS_HEIGHT;
          const itemBottom = (currentY + currentHeight) * DEFAULT_ROWS_HEIGHT;

          const targetLeft = (targetX * layoutWidthComputed) / DEFAULT_COLS;
          const targetRight =
            ((targetX + targetWidth) * layoutWidthComputed) / DEFAULT_COLS;
          const targetTop = targetY * DEFAULT_ROWS_HEIGHT;
          const targetBottom = (targetY + targetHeight) * DEFAULT_ROWS_HEIGHT;

          // ** Căn lề và hiển thị đường highlight như trước đây **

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

          // ** Tính toán khoảng cách và hiển thị khi gần nhau (dưới DISTANCE_THRESHOLD) **

          const verticalOverlap = Math.max(
            0,
            Math.min(itemBottom, targetBottom) - Math.max(itemTop, targetTop),
          );
          const horizontalOverlap = Math.max(
            0,
            Math.min(itemRight, targetRight) - Math.max(itemLeft, targetLeft),
          );

          // Kiểm tra khoảng cách ngang khi có trùng lặp dọc
          if (verticalOverlap > 0) {
            // Nếu item bên trái target
            if (itemRight <= targetLeft) {
              const distance = targetLeft - itemRight;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "horizontal",
                  distance: distance,
                  startX: itemRight,
                  endX: targetLeft,
                  y: Math.max(itemTop, targetTop) + verticalOverlap / 2,
                });
              }
            }
            // Nếu target bên trái item
            else if (targetRight <= itemLeft) {
              const distance = itemLeft - targetRight;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "horizontal",
                  distance: distance,
                  startX: targetRight,
                  endX: itemLeft,
                  y: Math.max(itemTop, targetTop) + verticalOverlap / 2,
                });
              }
            }
          }

          // Kiểm tra khoảng cách dọc khi có trùng lặp ngang
          if (horizontalOverlap > 0) {
            // Nếu item ở trên target
            if (itemBottom <= targetTop) {
              const distance = targetTop - itemBottom;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "vertical",
                  distance: distance,
                  startY: itemBottom,
                  endY: targetTop,
                  x: Math.max(itemLeft, targetLeft) + horizontalOverlap / 2,
                });
              }
            }
            // Nếu target ở trên item
            else if (targetBottom <= itemTop) {
              const distance = itemTop - targetBottom;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "vertical",
                  distance: distance,
                  startY: targetBottom,
                  endY: itemTop,
                  x: Math.max(itemLeft, targetLeft) + horizontalOverlap / 2,
                });
              }
            }
          }

          // ** Thêm trường hợp khi các item trên cùng một hàng hoặc cột và có kích thước đều nhau **

          // Kiểm tra nếu các item trên cùng một hàng và có chiều cao bằng nhau
          if (
            _round(itemTop, 2) === _round(targetTop, 2) &&
            _round(itemBottom - itemTop, 2) ===
              _round(targetBottom - targetTop, 2)
          ) {
            // Nếu item bên trái target
            if (itemRight <= targetLeft) {
              const distance = targetLeft - itemRight;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "horizontal",
                  distance: distance,
                  startX: itemRight,
                  endX: targetLeft,
                  y: itemTop + (itemBottom - itemTop) / 2,
                });
              }
            }
            // Nếu target bên trái item
            else if (targetRight <= itemLeft) {
              const distance = itemLeft - targetRight;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "horizontal",
                  distance: distance,
                  startX: targetRight,
                  endX: itemLeft,
                  y: itemTop + (itemBottom - itemTop) / 2,
                });
              }
            }
          }

          // Kiểm tra nếu các item trên cùng một cột và có chiều rộng bằng nhau
          if (
            _round(itemLeft, 2) === _round(targetLeft, 2) &&
            _round(itemRight - itemLeft, 2) ===
              _round(targetRight - targetLeft, 2)
          ) {
            // Nếu item ở trên target
            if (itemBottom <= targetTop) {
              const distance = targetTop - itemBottom;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "vertical",
                  distance: distance,
                  startY: itemBottom,
                  endY: targetTop,
                  x: itemLeft + (itemRight - itemLeft) / 2,
                });
              }
            }
            // Nếu target ở trên item
            else if (targetBottom <= itemTop) {
              const distance = itemTop - targetBottom;
              if (distance <= DISTANCE_THRESHOLD) {
                newDistanceLines.push({
                  type: "vertical",
                  distance: distance,
                  startY: targetBottom,
                  endY: itemTop,
                  x: itemLeft + (itemRight - itemLeft) / 2,
                });
              }
            }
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
      setDistanceLines(newDistanceLines);
    }, 100), // Giới hạn gọi hàm tối đa mỗi 100ms
    [layoutWidthComputed, showMargins, isPreview],
  );

  const handleDragStopOrResizeStop = useCallback(() => {
    setHighlightLine(defaultHighlight);
    setDistanceLines([]);
  }, [defaultHighlight]);

  useEffect(() => {
    if (isLeave) handleDragStopOrResizeStop();
  }, [isLeave]);

  useKeyboardScroll({ gridRef, scrollAmount: 300 });

  return (
    <div
      className={`flex-1 overflow-auto relative mr-12 bg-gray-200 layout-editor-detect ${getFontClass(
        font,
      )}`}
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
          transformOrigin: currentTransformOrigin,
          transition: "transform 0.2s ease",
        }}
        ref={layoutRef}
      >
        {/* Hiển Thị Margins chỉ khi margins được bật và không ở chế độ xem trước */}
        {showMargins && !isPreview && (
          <Margins currentMargins={currentMargins} />
        )}

        {/* Thêm GridLines ở đây */}
        {!isPreview && showGrids && (
          <GridLines
            cols={currentGrids.cols}
            rows={currentGrids.rows}
            width={layoutWidthComputed}
            height={layoutHeight}
            strokeColor="#999" // Bạn có thể thay đổi màu sắc theo ý muốn
            strokeWidth={1} // Thay đổi độ dày của đường nếu cần
          />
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
          onDragStop={(layout, oldItem, newItem) => {
            onDragStop(layout, oldItem, newItem);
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

        <HighlightLines
          highlightLine={highlightLine}
          layoutWidthComputed={layoutWidthComputed}
          DEFAULT_COLS={DEFAULT_COLS}
          DEFAULT_ROWS_HEIGHT={DEFAULT_ROWS_HEIGHT}
        />

        {/* Render các đường và nhãn khoảng cách */}
        <DistanceLines distanceLines={distanceLines} />
      </div>
    </div>
  );
}

export default React.memo(GridContainer);
