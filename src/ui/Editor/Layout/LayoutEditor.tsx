import React, { useState, useRef, useEffect, useCallback } from "react";
import { Layout } from "react-grid-layout";
import { ComponentInitType, ComponentType } from "@/types/layout";
import { isLayoutEqual } from "@/utils/layoutUtils";
import useGridSettings from "@/hooks/useGridSettings";
import "../Styles/gridLayout.css";
import "../Styles/effect.css";
import "react-resizable/css/styles.css";
import { Page } from "@/types/page";
import PageSettingsDialog from "../Modal/PageSettingsDialog";
import LayoutToolbar from "./LayoutToolbar";
import ComponentRenderer from "../Components/ComponentRenderer";
import useContextMenu from "@/hooks/useContextMenu";
import useUndoRedo from "@/hooks/useUndoRedo";
import {
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_SM_WIDTH,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";
import PopupEditor from "@/ui/Editor/Layout/PopupEditor";
import { ViewType } from "@/types/editor";
import _isEmpty from "lodash/isEmpty";
import MenuItems from "@/ui/Editor/Layout/MenuItems";
import GridContainer from "@/ui/Editor/Layout/GridContainer";
import Selecto from "react-selecto";
import debounce from "lodash.debounce";
import { v4 as uuid } from "uuid";

const PADDING = 20;

type LayoutProps = {
  components: ComponentType[];
  setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
  setSelectedComponent: (id: string | null) => void;
  selectedComponent: string | null;
  pageData: Page;
  gridRef: React.RefObject<HTMLDivElement>;
  isOpenProjectSetting: boolean;
  isOpenTab: boolean;
  activeView: ViewType;
  setActiveView: (v: ViewType) => void;
  onSyncClick: () => void;
  isPreview: boolean;
  font?: string;
};

const LayoutEditor: React.FC<LayoutProps> = ({
  components,
  setComponents,
  setSelectedComponent,
  selectedComponent,
  pageData,
  gridRef,
  isOpenProjectSetting,
  isOpenTab,
  activeView,
  setActiveView,
  onSyncClick,
  isPreview = false,
  font,
}) => {
  const layoutRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [multiSelectedComponents, setMultiSelectedComponents] = useState<
    string[]
  >([]);
  const [isSelecting, setIsSelecting] = useState(false);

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
  const [clickComp, setClickComp] = useState<string | null>(null);
  const { zoom, setZoom, zoomIn, zoomOut, resetZoom } = useGridSettings();
  const { height: layoutHeight, backgroundColor: layoutColor } =
    pageData.config;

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

  // Undo/Redo custom hook
  const {
    actionHistory,
    redoHistory,
    updateComponents,
    handleUndo,
    handleRedo,
  } = useUndoRedo(components, setComponents);

  const debouncedUpdateComponents = useCallback(
    debounce((newComponents: ComponentType[]) => {
      updateComponents(newComponents);
    }, 100),
    [updateComponents],
  );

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

  const [copiedMultiComponent, setCopiedMultiComponent] = useState<
    ComponentType[] | null
  >(null);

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
    i: comp.id,
    x: comp.layout.x,
    y: comp.layout.y,
    w: Math.round(comp.layout.w * 10), // Multiply by 10 to simulate 0.1 step
    h: Math.round(comp.layout.h * 10), // Multiply by 10 to simulate 0.1 step
    minW: 3,
    minH: 2,
  }));

  const onLayoutChange = (newLayout: Layout[]) => {
    if (isLayoutEqual(newLayout, components)) {
      return;
    }

    const updatedComponents = components.map((comp) => {
      const layoutItem = newLayout.find((item) => item.i === comp.id);

      if (layoutItem) {
        return {
          id: comp.id,
          type: comp.type,
          layout: {
            ...comp.layout,
            x: layoutItem.x,
            y: layoutItem.y,
            w: layoutItem.w / 10, // Divide back to restore original size
            h: layoutItem.h / 10, // Divide back to restore original size
            i: comp.id,
          },
          data: comp.data,
        };
      }
      return comp;
    });
    debouncedUpdateComponents(updatedComponents);
  };

  const maxRows = layoutHeight / 3;

  const getDropComponent = (_event: DragEvent, layoutItem: Layout): unknown => {
    const componentData = _event.dataTransfer?.getData("componentData");
    if (componentData) {
      const { type, data, height, width } = JSON.parse(componentData);
      if (layoutItem.y + height * 10 > maxRows) {
        layoutItem.y = maxRows - height * 10;
      }
      return {
        type,
        data,
        height,
        width,
      };
    }

    return {};
  };

  const onDrop = (layout: Layout[], layoutItem: Layout, _event: DragEvent) => {
    const componentInitType = getDropComponent(
      _event,
      layoutItem,
    ) as ComponentInitType;
    if (_isEmpty(componentInitType)) return;

    const id = uuid();
    const newComponent: ComponentType = {
      id,
      type: componentInitType.type,
      data: componentInitType.data,
      layout: {
        i: id,
        x: layoutItem.x,
        y: layoutItem.y,
        minH: 2,
        minW: 3,
        w: componentInitType.width,
        h: componentInitType.height,
      },
    };
    debouncedUpdateComponents([...components, newComponent]);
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

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (isPreview) return;

    if (isSelecting && multiSelectedComponents.length > 0) {
      setIsSelecting(false);
      return;
    }

    if (
      (e.target as HTMLElement).classList.contains("react-grid-layout") ||
      (e.target as HTMLElement).classList.contains("layout-editor-detect")
    ) {
      setSelectedComponent(null);
      setClickComp(null);
      setMultiSelectedComponents([]);
    }
    handleCloseContextMenu();
  };

  const handleEdit = () => {
    if (contextMenu?.componentId != null) {
      const component = components.find(
        (comp) => comp.id === contextMenu.componentId,
      );
      if (component) {
        setSelectedComponent(component.id);
        setClickComp(component.id);
      }
    }
    handleCloseContextMenu();
  };

  const handleCopy = () => {
    if (multiSelectedComponents.length > 0) {
      const componentsToCopy = components.filter((comp) =>
        multiSelectedComponents.includes(comp.id),
      );
      setCopiedMultiComponent(componentsToCopy.map((comp) => ({ ...comp })));
      setPasteCount(0);
    } else if (clickComp != null) {
      const component = components.find((comp) => comp.id === clickComp);
      if (component) {
        setCopiedComponent({ ...component });
        setPasteCount(0); // Reset paste count when copying a new component
      }
      setCopiedMultiComponent(null);
    }
    handleCloseContextMenu();
  };

  const handlePaste = () => {
    if (copiedMultiComponent && copiedMultiComponent.length > 0) {
      const offsetIncrement = 5; // Khoảng cách mỗi lần dán
      const totalOffset = offsetIncrement * (pasteCount + 1);

      const newComponents = copiedMultiComponent.map((copiedComp) => {
        const newId = uuid();
        return {
          id: newId,
          type: copiedComp.type,
          layout: {
            ...copiedComp.layout,
            x: copiedComp.layout.x + totalOffset,
            y: copiedComp.layout.y + totalOffset,
            i: newId,
          },
          data: copiedComp.data,
        };
      });

      debouncedUpdateComponents([...components, ...newComponents]);
      setClickComp(null);
      setPasteCount(pasteCount + 1);
    } else if (copiedComponent) {
      const newId = uuid();
      const componentWidth = Math.round(copiedComponent.layout.w * 10);
      const componentHeight = Math.round(copiedComponent.layout.h * 10);

      const offsetIncrement = 5; // Grid units per paste
      const totalOffset = offsetIncrement * (pasteCount + 1);

      let newX = copiedComponent.layout.x + totalOffset;
      let newY = copiedComponent.layout.y + totalOffset;

      if (newX + componentWidth > DEFAULT_COLS) {
        newX = 0; // Reset to start
      }

      if (newY + componentHeight > maxRows) {
        newY = 0; // Reset to start
      }

      const newComponent: ComponentType = {
        id: newId,
        type: copiedComponent.type,
        layout: {
          ...copiedComponent.layout,
          x: newX,
          y: newY,
          i: newId,
        },
        data: copiedComponent.data,
      };
      debouncedUpdateComponents([...components, newComponent]);
      setClickComp(newId);
      setPasteCount(pasteCount + 1);
    }
    handleCloseContextMenu();
  };

  const handleDelete = () => {
    if (multiSelectedComponents.length > 0) {
      const updatedComponents = components.filter(
        (comp) => !multiSelectedComponents.includes(comp.id),
      );
      debouncedUpdateComponents(updatedComponents);
      setMultiSelectedComponents([]);
      setClickComp(null);
      setSelectedComponent(null);
    } else if (clickComp !== null) {
      const updatedComponents = components.filter(
        (comp) => comp.id !== clickComp,
      );
      debouncedUpdateComponents(updatedComponents);
      if (selectedComponent === clickComp) {
        setSelectedComponent(null);
        setClickComp(null);
      }
    }
    handleCloseContextMenu();
  };

  const handleSelectAll = () => {
    const listCompIds = components.map((comp) => comp.id);
    setMultiSelectedComponents(listCompIds);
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
        debouncedUpdateComponents(updatedComponents);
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
        debouncedUpdateComponents(updatedComponents);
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

      if (event.ctrlKey && event.key === "c") {
        event.preventDefault();
        handleCopy();
      } else if (event.ctrlKey && event.key === "v") {
        // Ctrl + V
        event.preventDefault();
        setSelectedComponent(null);
        handlePaste();
      } else if (event.key === "Delete") {
        event.preventDefault();
        handleDelete();
      } else if (event.ctrlKey && event.key === "z") {
        // Ctrl + Z
        event.preventDefault();
        setSelectedComponent(null);
        handleUndo();
      }
      if (event.ctrlKey && event.key === "a") {
        event.preventDefault();
        handleSelectAll();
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

  const handleBgContext = (e: React.MouseEvent) => {
    if (isPreview) return;

    handleContextMenu(e, null);
    setSelectedComponent(null);
  };

  const onDragStart = () => {
    handleCloseContextMenu();
    setIsDragging(true);
  };

  const onDragStop = (currentLayout: Layout[]) => {
    if (isPreview) return;
    setIsDragging(false);
    onLayoutChange(currentLayout);
  };

  return (
    <div className={`flex flex-col flex-1 overflow-hidden`}>
      <GridContainer
        font={font}
        isPreview={isPreview}
        handleBgContext={handleBgContext}
        handleBackgroundClick={handleBackgroundClick}
        gridRef={gridRef}
        layoutWidthComputed={layoutWidthComputed}
        layoutHeight={layoutHeight}
        layoutColor={layoutColor}
        transformScale={transformScale}
        layoutRef={layoutRef}
        layout={layout}
        maxRows={maxRows}
        onLayoutChange={onLayoutChange}
        onDrop={onDrop}
        zoom={zoom}
        onDragStart={onDragStart}
        onDragStop={onDragStop}
        children={components.map((comp) => (
          <div
            key={comp.id}
            id={`grid-item-${comp.id}`}
            className={
              isPreview
                ? ""
                : `grid-item border-b hover:bg-gray-100 cursor-pointer bg-transparent ${
                    comp.id === clickComp ||
                    multiSelectedComponents.includes(comp.id)
                      ? "border border-gray-800"
                      : "border border-gray-300"
                  }`
            }
            onDoubleClick={(e) => {
              e.stopPropagation();
              if (isPreview) return;
              if (!isDragging) {
                setSelectedComponent(comp.id);
                setClickComp(comp.id);
              }
            }}
            onContextMenu={(e) => {
              e.stopPropagation();
              if (isPreview) return;
              handleContextMenu(e, comp.id);
              setClickComp(comp.id);
              if (
                !multiSelectedComponents.includes(comp.id) ||
                multiSelectedComponents.length === 1
              ) {
                setMultiSelectedComponents([]);
              }
              setSelectedComponent(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (isPreview) return;
              if (!isDragging) {
                handleCloseContextMenu();
                setClickComp(comp.id);
                setMultiSelectedComponents([]);
                if (isOpenTab) setSelectedComponent(null);
              }
            }}
          >
            <ComponentRenderer component={comp} isEditMode={!isPreview} />
          </div>
        ))}
      />

      <PageSettingsDialog
        open={openSettings}
        onClose={handleCloseSettings}
        currentSettings={pageData.config}
      />

      <MenuItems
        contextMenu={contextMenu}
        handleCloseContextMenu={handleCloseContextMenu}
        handleEdit={handleEdit}
        bringToFront={bringToFront}
        sendBackward={sendBackward}
        handleCopy={handleCopy}
        copiedComponent={
          Boolean(copiedComponent) ||
          Boolean(copiedMultiComponent && copiedMultiComponent.length > 0)
        }
        handlePaste={handlePaste}
        backgroundContextMenu={backgroundContextMenu}
        actionHistory={actionHistory}
        handleDelete={handleDelete}
        handleUndo={handleUndo}
        handleRedo={handleRedo}
        redoHistory={redoHistory}
        isMultiSelect={multiSelectedComponents.length > 0}
        isMultiCopied={Boolean(
          copiedMultiComponent && copiedMultiComponent.length > 0,
        )}
      />

      <PopupEditor
        isPopupOpen={selectedComponent != null}
        selectedComp={selectedComp}
        setSelectedComponent={setSelectedComponent}
        components={components}
        setComponents={(components: ComponentType[]) => {
          setComponents(components);
          debouncedUpdateComponents(components);
        }}
        key={`componentEditor${selectedComp?.id}`}
        containerWidth={layoutWidthComputed}
      />

      <LayoutToolbar
        zoomLevel={zoom}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFit={handleFit}
        onReset={resetZoom}
        onOpenSettings={handleOpenSettings}
        onDesktopClick={handleDesktopClick}
        onTabletClick={handleTabletClick}
        onMobileClick={handleMobileClick}
        onSyncClick={onSyncClick}
        onRedo={() => {
          if (
            selectedComponent !== null ||
            openSettings ||
            isOpenProjectSetting ||
            isPreview
          )
            return;

          handleRedo();
        }}
        onUndo={() => {
          if (
            selectedComponent !== null ||
            openSettings ||
            isOpenProjectSetting ||
            isPreview
          )
            return;

          handleUndo();
        }}
        canRedo={redoHistory.length > 0}
        canUndo={actionHistory.length > 0}
        activeView={activeView}
        isPreview={isPreview}
      />

      {!isPreview &&
        !isDragging &&
        selectedComponent === null &&
        !openSettings &&
        !isOpenProjectSetting && (
          <Selecto
            container={layoutRef.current}
            selectableTargets={[".grid-item"]}
            hitRate={0}
            selectByClick={true}
            selectFromInside={false}
            ratio={0}
            onSelect={(e) => {
              const selectedIds = e.selected.map(
                (el) => el.getAttribute("id")?.replace("grid-item-", "") || "",
              );
              if (selectedIds && selectedIds.length > 0)
                setMultiSelectedComponents(selectedIds);
            }}
            onDragStart={(e) => {
              if (
                e.inputEvent.target.classList.contains("grid-item") &&
                multiSelectedComponents.includes(
                  e.inputEvent.target.getAttribute("data-grid-id"),
                )
              ) {
                e.stop();
              }
            }}
            onSelectEnd={(e) => {
              if (e.isDragStart) {
                e.inputEvent.preventDefault();
              }
              // Đặt trạng thái isSelecting thành true khi kết thúc việc chọn
              if (e.selected.length > 0) {
                setIsSelecting(true); // <--- Thêm dòng này
              }
            }}
          />
        )}
    </div>
  );
};

export default LayoutEditor;
