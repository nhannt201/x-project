import React, { useState, useRef, useEffect, useCallback } from "react";
import GridLayout, { Layout } from "react-grid-layout";
import { ComponentType } from "@/types/layout";
import { isLayoutEqual } from "@/utils/layoutUtils";
import useGridSettings from "@/hooks/useGridSettings";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Page } from "@/types/page";
import PageSettingsDialog from "../Modal/PageSettingsDialog";
import LayoutToolbar from "./LayoutToolbar";
import ComponentRenderer from "../Components/ComponentRenderer";
import ComponentEditor from "../Components/ComponentEditor";
import useContextMenu from "@/hooks/useContextMenu";
import usePopoverPosition from "@/hooks/usePopoverPosition";
import useUndoRedo from "@/hooks/useUndoRedo";
import ContextMenu from "./ContextMenu";
import Fade from "@mui/material/Fade";
import {
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_SM_WIDTH,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";

const PADDING = 20;

interface ComponentRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

type LayoutProps = {
  components: ComponentType[];
  setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
  setSelectedComponent: (id: number | null) => void;
  selectedComponent: number | null;
  pageData: Page;
  layoutRef: React.RefObject<HTMLDivElement>;
  isOpenProjectSetting: boolean;
  isOpenTab: boolean;
  activeView: "desktop" | "mobile" | "tablet";
  setActiveView: (v: "desktop" | "mobile" | "tablet") => void;
  onSyncClick: () => void;
  isPreview: boolean;
};

const LayoutEditor: React.FC<LayoutProps> = ({
  components,
  setComponents,
  setSelectedComponent,
  selectedComponent,
  pageData,
  layoutRef,
  isOpenProjectSetting,
  isOpenTab,
  activeView,
  setActiveView,
  onSyncClick,
  isPreview = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // State để lưu trữ chiều rộng của gridRef
  const [gridWidth, setGridWidth] = useState<number>(
    gridRef.current?.clientWidth ?? DEFAULT_LG_WIDTH,
  );

  // Sử dụng ResizeObserver để theo dõi thay đổi kích thước của gridRef
  useEffect(() => {
    if (!gridRef.current) return;

    // Hàm cập nhật chiều rộng
    const updateWidth = () => {
      if (gridRef.current) {
        setGridWidth(gridRef.current.clientWidth);
      }
    };

    // Khởi tạo ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(gridRef.current);

    // Cập nhật chiều rộng ban đầu
    updateWidth();

    // Dọn dẹp khi component unmount
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Kiểm tra đã click vào component để thực hiện được event key.
  const [clickComp, setClickComp] = useState<number | null>(null);
  const { settings, zoom, setZoom, zoomIn, zoomOut, resetZoom } =
    useGridSettings(pageData);
  const { layoutHeight, layoutColor } = settings;

  const layoutWidthComputed =
    activeView === "desktop"
      ? DEFAULT_LG_WIDTH
      : activeView === "tablet"
        ? DEFAULT_SM_WIDTH
        : DEFAULT_XS_WIDTH;

  // Custom hooks for context menu and popover position
  const {
    contextMenu,
    backgroundContextMenu,
    handleContextMenu,
    handleCloseContextMenu,
  } = useContextMenu();

  const { popoverPosition, calculatePopoverPosition } = usePopoverPosition({
    editorWidth: DEFAULT_LG_WIDTH,
    editorHeight: layoutHeight,
  });
  const popoverRef = useRef<HTMLDivElement>(null);

  const handleComponentDbClick = (e: React.MouseEvent, comp: ComponentType) => {
    e.stopPropagation();
    if (!isDragging) {
      setSelectedComponent(comp.id);
      handleCloseContextMenu();
      if (gridRef.current) {
        // Lấy DOM node của component được click
        const componentId = `grid-item-${comp.id}`;
        const componentElement = document.getElementById(componentId);
        if (componentElement) {
          const editorRect = gridRef.current.getBoundingClientRect();
          const componentRect = componentElement.getBoundingClientRect();

          // Tính vị trí relative của component trong editor
          const x =
            componentRect.left - editorRect.left + gridRef.current.scrollLeft;
          const y =
            componentRect.top - editorRect.top + gridRef.current.scrollTop;

          // Chuẩn bị dữ liệu componentRect
          const componentData: ComponentRect = {
            top: y,
            left: x,
            width: componentRect.width,
            height: componentRect.height,
          };

          // Truyền dữ liệu vào hook để tính toán vị trí popover
          calculatePopoverPosition(componentData, popoverRef);
        }
      }
    }
  };

  // Undo/Redo custom hook
  const {
    actionHistory,
    redoHistory,
    updateComponents,
    handleUndo,
    handleRedo,
  } = useUndoRedo(components, setComponents);

  const handleDesktopClick = () => {
    setActiveView("desktop");
    setZoom(1);
  };
  const handleMobileClick = () => {
    setActiveView("mobile");
    setZoom(1);
  };
  const handleTabletClick = () => {
    setActiveView("tablet");
    setZoom(1);
  };

  const [copiedComponent, setCopiedComponent] = useState<ComponentType | null>(
    null,
  );
  const [pasteCount, setPasteCount] = useState(0);

  // Adjust zoom based on settings
  const handleFit = () => {
    if (gridRef.current) {
      const containerWidth = gridRef.current.clientWidth;

      const zoomWidth = (containerWidth - PADDING * 4) / DEFAULT_LG_WIDTH;
      const newZoom = Math.min(zoomWidth, 2);
      setZoom(newZoom);

      // Sử dụng setTimeout để đảm bảo DOM đã được cập nhật trước khi điều chỉnh cuộn
      setTimeout(() => {
        const container = gridRef.current;
        if (container) {
          // Kiểm tra và điều chỉnh cuộn ngang
          if (container.scrollWidth > container.clientWidth) {
            container.scrollLeft =
              (container.scrollWidth - container.clientWidth) / 2;
          }

          // Đặt thanh cuộn dọc ở top
          container.scrollTop = 0;
        }
      }, 0);
    }
  };

  // Open SettingsDialog
  const [openSettings, setOpenSettings] = useState<boolean>(false);
  const handleOpenSettings = () => setOpenSettings(true);
  const handleCloseSettings = () => setOpenSettings(false);

  // Set zoom to 100% when component mounts
  useEffect(() => {
    setZoom(1);
  }, [setZoom]);

  const layout: Layout[] = components.map((comp) => ({
    i: comp.id.toString(),
    x: comp.x,
    y: comp.y,
    w: Math.round(comp.w * 10), // Multiply by 10 to simulate 0.1 step
    h: Math.round(comp.h * 10), // Multiply by 10 to simulate 0.1 step
    minW: 3,
    minH: 2,
  }));

  const onLayoutChange = (newLayout: Layout[]) => {
    if (isLayoutEqual(newLayout, components)) {
      return;
    }

    const updatedComponents = components.map((comp) => {
      const layoutItem = newLayout.find(
        (item) => item.i === comp.id.toString(),
      );

      if (layoutItem) {
        return {
          ...comp,
          x: layoutItem.x,
          y: layoutItem.y,
          w: layoutItem.w / 10, // Divide back to restore original size
          h: layoutItem.h / 10, // Divide back to restore original size
        };
      }
      return comp;
    });
    updateComponents(updatedComponents);
  };

  const maxRows = layoutHeight / 3;

  const onDrop = (layout: Layout[], layoutItem: Layout, _event: DragEvent) => {
    const componentData = _event.dataTransfer?.getData("componentData");
    if (!componentData) return;

    const {
      droppedType,
      droppedContent,
      droppedSize: { height: itemHeight, width: itemWidth },
    } = JSON.parse(componentData);

    // Ensure item doesn't exceed max height
    if (layoutItem.y + itemHeight * 10 > maxRows) {
      layoutItem.y = maxRows - itemHeight * 10;
    }

    const newComponent: ComponentType = {
      id: Date.now(),
      type: droppedType,
      content: droppedContent,
      x: layoutItem.x,
      y: layoutItem.y,
      w: itemWidth,
      h: itemHeight,
      minH: 2,
      minW: 3,
    };
    updateComponents([...components, newComponent]);
  };

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (isPreview) return;

    if (
      (e.target as HTMLElement).classList.contains("react-grid-layout") ||
      (e.target as HTMLElement).classList.contains("layout-editor-detect")
    ) {
      setSelectedComponent(null);
      setClickComp(null);
    }
    handleCloseContextMenu();
  };

  useEffect(() => {
    if (isOpenProjectSetting || openSettings) {
      setSelectedComponent(null);
      handleCloseContextMenu();
    }
  }, [
    handleCloseContextMenu,
    isOpenProjectSetting,
    setSelectedComponent,
    openSettings,
  ]);

  const handleCopy = () => {
    if (contextMenu?.componentId != null) {
      const component = components.find(
        (comp) => comp.id === contextMenu.componentId,
      );
      if (component) {
        setCopiedComponent({ ...component });
        setPasteCount(0); // Reset paste count when copying a new component
      }
    }
    handleCloseContextMenu();
  };

  const handlePaste = () => {
    if (copiedComponent) {
      const newId = Date.now();
      const componentWidth = Math.round(copiedComponent.w * 10);
      const componentHeight = Math.round(copiedComponent.h * 10);

      const offsetIncrement = 5; // Grid units per paste
      const totalOffset = offsetIncrement * (pasteCount + 1);

      let newX = copiedComponent.x + totalOffset;
      let newY = copiedComponent.y + totalOffset;

      if (newX + componentWidth > DEFAULT_COLS) {
        newX = 0; // Reset to start
      }

      if (newY + componentHeight > maxRows) {
        newY = 0; // Reset to start
      }

      const newComponent: ComponentType = {
        ...copiedComponent,
        id: newId,
        x: newX,
        y: newY,
      };
      updateComponents([...components, newComponent]);
      setClickComp(newId);
      setPasteCount(pasteCount + 1);
    }
    handleCloseContextMenu();
  };

  const handleDelete = () => {
    if (contextMenu?.componentId != null) {
      const updatedComponents = components.filter(
        (comp) => comp.id !== contextMenu.componentId,
      );
      updateComponents(updatedComponents);
      if (selectedComponent === contextMenu.componentId) {
        setSelectedComponent(null);
        setClickComp(null);
      }
    }
    handleCloseContextMenu();
  };

  const bringToFront = () => {
    if (contextMenu?.componentId != null) {
      const index = components.findIndex(
        (comp) => comp.id === contextMenu.componentId,
      );
      if (index !== -1) {
        const updatedComponents = [...components];
        const [movedComponent] = updatedComponents.splice(index, 1);
        updatedComponents.push(movedComponent); // Add to the end to bring to front
        updateComponents(updatedComponents);
      }
    }
    handleCloseContextMenu();
  };

  const sendBackward = () => {
    if (contextMenu?.componentId != null) {
      const index = components.findIndex(
        (comp) => comp.id === contextMenu.componentId,
      );
      if (index !== -1) {
        const updatedComponents = [...components];
        const [movedComponent] = updatedComponents.splice(index, 1);
        updatedComponents.unshift(movedComponent); // Add to the start to send backward
        updateComponents(updatedComponents);
      }
    }
    handleCloseContextMenu();
  };

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (
        selectedComponent !== null ||
        openSettings ||
        isOpenProjectSetting ||
        isPreview
      )
        return;

      if (event.ctrlKey && event.key === "c" && clickComp != null) {
        // Ctrl + C
        const component = components.find((comp) => comp.id === clickComp);
        if (component) {
          setCopiedComponent({ ...component });
          setPasteCount(0); // Reset paste count khi sao chép một component mới
        }
      } else if (event.ctrlKey && event.key === "v") {
        // Ctrl + V
        event.preventDefault();
        setSelectedComponent(null);
        handlePaste();
      } else if (event.key === "Delete" && clickComp != null) {
        // Delete
        const updatedComponents = components.filter(
          (comp) => comp.id !== clickComp,
        );
        updateComponents(updatedComponents);
        setClickComp(null);
        setSelectedComponent(null);
      } else if (event.ctrlKey && event.key === "z") {
        // Ctrl + Z
        event.preventDefault();
        setSelectedComponent(null);
        handleUndo();
      } else if (
        (event.ctrlKey && event.key === "y") ||
        (event.ctrlKey && event.shiftKey && event.key === "Z")
      ) {
        // Ctrl + Y hoặc Ctrl + Shift + Z
        event.preventDefault();
        setSelectedComponent(null);
        handleRedo();
      }
    },
    [
      components,
      copiedComponent,
      selectedComponent,
      clickComp,
      handleUndo,
      handleRedo,
      handlePaste,
    ],
  );

  useEffect(() => {
    if (isPreview) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  const selectedComp = components.find((comp) => comp.id === selectedComponent);

  const transformScale = isPreview ? (gridWidth ?? 1) / DEFAULT_LG_WIDTH : zoom;

  return (
    <div className={`flex flex-col flex-1 overflow-hidden`}>
      <div
        className={`flex-1 overflow-auto relative mr-12 bg-gray-200 layout-editor-detect`}
        onClick={handleBackgroundClick}
        onContextMenu={(e) => {
          if (isPreview) return;

          handleContextMenu(e, null);
          setSelectedComponent(null);
        }}
        ref={gridRef}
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
            onDragStart={() => {
              handleCloseContextMenu();
              setIsDragging(true);
            }}
            onDragStop={(currentLayout: Layout[]) => {
              if (isPreview) return;
              setIsDragging(false);
              onLayoutChange(currentLayout);
            }}
            compactType={null}
            margin={[0, 0]}
            containerPadding={[0, 0]}
            allowOverlap={true}
            autoSize={false}
            resizeHandles={["sw", "nw", "se", "ne"]}
            preventCollision={false}
            useCSSTransforms={false}
            isResizable={!isPreview}
            isDraggable={!isPreview}
          >
            {components.map((comp) => (
              <div
                key={comp.id}
                id={`grid-item-${comp.id}`}
                className={
                  isPreview
                    ? ""
                    : `grid-item border-b hover:bg-gray-100 cursor-pointer bg-transparent ${
                        comp.id === clickComp
                          ? "border border-gray-800"
                          : "border border-gray-300"
                      } transition-opacity duration-300 transform ${
                        comp.id === selectedComponent ||
                        comp.id === clickComp ||
                        selectedComponent === null
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-10 scale-95 translate-y-0"
                      }`
                }
                onDoubleClick={(e) => {
                  if (isPreview) return;
                  handleComponentDbClick(e, comp);
                }}
                onContextMenu={(e) => {
                  e.stopPropagation();
                  if (isPreview) return;
                  handleContextMenu(e, comp.id);
                  setSelectedComponent(null);
                }}
                onClick={() => {
                  if (isPreview) return;
                  handleCloseContextMenu();
                  setClickComp(comp.id);
                  if (isOpenTab || (popoverPosition !== null && !isOpenTab))
                    setSelectedComponent(null);
                }}
              >
                <ComponentRenderer component={comp} isEditMode={!isPreview} />
              </div>
            ))}
          </GridLayout>
        </div>
        <PageSettingsDialog
          open={openSettings}
          onClose={handleCloseSettings}
          currentSettings={settings}
        />

        {/* Component Context Menu */}
        {contextMenu && (
          <ContextMenu
            mouseX={contextMenu.mouseX}
            mouseY={contextMenu.mouseY}
            onClose={handleCloseContextMenu}
          >
            <ul className="bg-white shadow-md rounded-md overflow-hidden">
              <li
                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={handleCopy}
              >
                Sao chép (Ctrl+C)
              </li>
              <li
                className={`px-4 py-2 ${
                  !copiedComponent
                    ? "text-gray-400 cursor-not-allowed"
                    : "hover:bg-gray-100 cursor-pointer"
                }`}
                onClick={copiedComponent ? handlePaste : undefined}
              >
                Dán (Ctrl+V)
              </li>
              <li
                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={handleDelete}
              >
                Xóa (Del)
              </li>
              <li
                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={bringToFront}
              >
                Đưa lên trên cùng
              </li>
              <li
                className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={sendBackward}
              >
                Đưa xuống dưới cùng
              </li>
            </ul>
          </ContextMenu>
        )}

        {/* Background Context Menu */}
        {backgroundContextMenu && (
          <ContextMenu
            mouseX={backgroundContextMenu.mouseX}
            mouseY={backgroundContextMenu.mouseY}
            onClose={handleCloseContextMenu}
          >
            <ul className="bg-white shadow-md rounded-md overflow-hidden">
              <li
                className={`px-4 py-2 ${
                  actionHistory.length === 0
                    ? "text-gray-400 cursor-not-allowed"
                    : "hover:bg-gray-100 cursor-pointer"
                }`}
                onClick={actionHistory.length > 0 ? handleUndo : undefined}
              >
                Undo (Ctrl+Z)
              </li>
              <li
                className={`px-4 py-2 ${
                  redoHistory.length === 0
                    ? "text-gray-400 cursor-not-allowed"
                    : "hover:bg-gray-100 cursor-pointer"
                }`}
                onClick={redoHistory.length > 0 ? handleRedo : undefined}
              >
                Redo (Ctrl+Y)
              </li>
              <li
                className={`px-4 py-2 ${
                  !copiedComponent
                    ? "text-gray-400 cursor-not-allowed"
                    : "hover:bg-gray-100 cursor-pointer"
                }`}
                onClick={copiedComponent ? handlePaste : undefined}
              >
                Paste (Ctrl+V)
              </li>
            </ul>
          </ContextMenu>
        )}

        {/* Editing Popover */}
        {selectedComponent != null && (
          <Fade in={true} timeout={{ enter: 300, exit: 200 }}>
            <div
              ref={popoverRef}
              id="popover"
              role="dialog"
              aria-modal="true"
              aria-labelledby="popover-title"
              className="absolute z-50 bg-white border border-gray-800 shadow-lg p-4 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg max-h-60 overflow-y-auto"
              style={{
                top: popoverPosition.top,
                left: popoverPosition.left,
              }}
            >
              <ComponentEditor
                component={selectedComp}
                editComponent={(newProps) => {
                  setComponents((prevComponents) =>
                    prevComponents.map((comp) =>
                      comp.id === selectedComponent
                        ? { ...comp, ...newProps }
                        : comp,
                    ),
                  );
                }}
              />
            </div>
          </Fade>
        )}
      </div>

      <LayoutToolbar
        zoomLevel={zoom}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFit={handleFit} // Đảm bảo rằng nút "Fit" gọi hàm handleFit đã được sửa đổi
        onReset={resetZoom}
        onOpenSettings={handleOpenSettings}
        onDesktopClick={handleDesktopClick}
        onTabletClick={handleTabletClick}
        onMobileClick={handleMobileClick}
        onSyncClick={onSyncClick}
        onRedo={handleRedo}
        onUndo={handleUndo}
        canRedo={redoHistory.length > 0}
        canUndo={actionHistory.length > 0}
        activeView={activeView}
        isPreview={isPreview}
      />
    </div>
  );
};

export default LayoutEditor;
