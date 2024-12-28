import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  memo,
} from "react";
import { Layout } from "react-grid-layout";
import { ComponentInitType, ComponentType } from "@/types/layout";
import {
  convertComponentOptions,
  convertLayouts,
  createSelectionGroup,
  createUngroupItems,
  extractCompState,
  extractSectionIds,
  getDropComponent,
  isGroupItems,
  isLayoutEqual,
  renewCompIds,
} from "@/utils/layoutUtils";
import LayoutToolbar from "./LayoutToolbar";
import useContextMenu from "@/hooks/useContextMenu";
import useUndoRedo from "@/hooks/useUndoRedo";
import {
  advancedTypes,
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_PAGE_CONFIG,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_SM_WIDTH,
  DEFAULT_STEP_SCALE,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";
import PopupEditor from "@/ui/Editor/Modal/ComponentEditor/PopupEditor";
import { ViewType } from "@/types/editor";
import _isEmpty from "lodash/isEmpty";
import MenuItems from "@/ui/Editor/Layout/MenuItems";
import GridContainer from "@/ui/Editor/Layout/GridContainer";
import Selecto from "react-selecto";
import debounce from "lodash.debounce";
import { v4 as uuid } from "uuid";
import useKeyboardShortcuts from "@/hooks/useKeyboardShortcuts";
import _upperFirst from "lodash/upperFirst";
import { useCommonState } from "@/stores/useCommonState";

import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import { useCompStateStore } from "@/stores/useCompStateStore";
import { useActiveViewStore } from "@/stores/useActiveViewStore";
import { useMessageStore } from "@/stores/useMessageStore";
import { addGroupComponent } from "@/actions/componentActions";
import useComponentsStore from "@/stores/useComponentsStore";
import { useShallow } from "zustand/react/shallow";
import { useUserContext } from "@/contexts/UserContext";
import { useZoomStore } from "@/stores/useZoomStore";
import { useStateActionsStore } from "@/stores/useStateActionsStore";
import CustomGridItem from "@/ui/Editor/Layout/CustomGridItem";
import { usePageStore } from "@/stores/usePageStore";
import { useGroupItemStore } from "@/stores/useGroupItemStore";
import { useCompSectionStore } from "@/stores/useCompSectionStore";
import { useTour } from "@reactour/tour";
import {
  groupCompSteps,
  publishPage,
  touchCompSteps,
} from "@/utils/guideSteps";

const ComponentRenderer = dynamic(
  () => import("@/ui/Components/ComponentRenderer"),
  {
    loading: () => <LoadingFullSize />,
    ssr: true,
  },
);

const PADDING = 20;

type LayoutProps = {
  setSelectedComponent: (id: string | null) => void;
  selectedComponent: string | null;
  gridRef: React.RefObject<HTMLDivElement>;
  isPreview: boolean;
};

const LayoutEditor: React.FC<LayoutProps> = ({
  setSelectedComponent,
  selectedComponent,
  gridRef,
  isPreview = false,
}) => {
  const {
    setIsOpen,
    setSteps,
    setCurrentStep,
    currentStep,
    isOpen: isOpenTour,
  } = useTour();

  const pageOptions = usePageStore((state) => state.pageListOptions);

  const setActiveView = useActiveViewStore((state) => state.setActiveView);
  const activeView = useActiveViewStore((state) => state.activeView);

  const setMessage = useMessageStore((state) => state.setMessage);

  const isShowPopup = useCommonState((state) => state.isShowPopup);

  const {
    heightDesktop = DEFAULT_PAGE_CONFIG.heightDesktop,
    heightTablet = DEFAULT_PAGE_CONFIG.heightTablet,
    heightMobile = DEFAULT_PAGE_CONFIG.heightMobile,
  } = usePageStore((state) => state.config);

  const setRenewReuseAPI = useStateActionsStore(
    (state) => state.setRenewReuseAPI,
  );

  const {
    contextMenu,
    backgroundContextMenu,
    handleContextMenu,
    handleCloseContextMenu,
  } = useContextMenu();

  const {
    plan: { features },
  } = useUserContext();

  const { components, setComponents } = useComponentsStore(
    useShallow((state) => ({
      components:
        activeView === "desktop"
          ? state.lgComponents
          : activeView === "tablet"
            ? state.smComponents
            : state.xsComponents,
      setComponents:
        activeView === "desktop"
          ? state.setLgComponents
          : activeView === "tablet"
            ? state.setSmComponents
            : state.setXsComponents,
    })),
  );

  const setLayoutWidth = useGroupItemStore((state) => state.setLayoutWidth);

  const compState = useMemo(() => extractCompState(components), [components]);

  const setCompState = useCompStateStore((state) => state.setCompState);
  const setSectionIds = useCompSectionStore((state) => state.setSectionIds);
  useEffect(() => {
    setCompState(compState);
    setSectionIds(extractSectionIds(components));
  }, [components, isPreview, activeView]);

  useEffect(() => {
    const tourCompletedEditor = localStorage.getItem("tourCompletedEditor");
    if (!tourCompletedEditor) return;

    const tourCompleted = localStorage.getItem("tourCompletedTouchComp");

    if (currentStep + 1 === touchCompSteps.length) {
      localStorage.setItem("tourCompletedTouchComp", "true");
    }

    if (!tourCompleted && components.length > 0 && !isOpenTour) {
      if (setSteps) {
        const filteredSteps = touchCompSteps.filter((step) =>
          document.querySelector(step.selector),
        );
        setSteps(filteredSteps);
        setCurrentStep(0);
        setIsOpen(true);
      }
    }
  }, [
    setIsOpen,
    setSteps,
    setCurrentStep,
    components,
    currentStep,
    isOpenTour,
  ]);

  const isEdited = usePageStore((state) => state.edited);
  useEffect(() => {
    const tourCompletedTouchComp = localStorage.getItem(
      "tourCompletedTouchComp",
    );

    if (!tourCompletedTouchComp) return;

    const tourCompleted = localStorage.getItem("tourCompletedDraftEditor");
    if (!tourCompleted && isEdited && components.length > 0) {
      if (setSteps) {
        const filteredSteps = publishPage.filter((step) =>
          document.querySelector(step.selector),
        );
        setSteps(filteredSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedDraftEditor", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, isEdited, components]);

  const layoutRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [multiSelectedComponents, setMultiSelectedComponents] = useState<
    string[]
  >([]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedGroup");
    if (!tourCompleted && multiSelectedComponents.length > 1) {
      if (setSteps) {
        setSteps(groupCompSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedGroup", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, multiSelectedComponents]);

  const [isSelecting, setIsSelecting] = useState(false);

  const [gridWidth, setGridWidth] = useState<number>(
    gridRef.current?.clientWidth ?? DEFAULT_LG_WIDTH,
  );

  useEffect(() => {
    if (!gridRef.current) return;

    const updateWidth = () => {
      if (gridRef.current) {
        setGridWidth(gridRef.current.clientWidth);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(gridRef.current);

    updateWidth();

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Kiểm tra đã click vào component để thực hiện event key.
  const [clickComp, setClickComp] = useState<string | null>(null);
  const { zoom, setZoom, resetZoom } = useZoomStore(
    useShallow((state) => ({
      setZoom: state.setZoom,
      resetZoom: state.resetZoom,
      zoom: state.zoom,
    })),
  );

  const handleFit = () => {
    if (gridRef.current) {
      const containerWidth = gridRef.current.clientWidth;

      const zoomWidth = (containerWidth - PADDING * 4) / DEFAULT_LG_WIDTH;
      const newZoom = Math.min(zoomWidth, 2);
      setZoom(newZoom);

      setTimeout(() => {
        const container = gridRef.current;
        if (container) {
          if (container.scrollWidth > container.clientWidth) {
            container.scrollLeft =
              (container.scrollWidth - container.clientWidth) / 2;
          }

          container.scrollTop = 0;
        }
      }, 0);
    }
  };

  const layoutHeight: number =
    activeView === "desktop"
      ? heightDesktop
      : activeView === "tablet"
        ? heightTablet
        : heightMobile;

  const layoutWidthComputed =
    activeView === "desktop"
      ? DEFAULT_LG_WIDTH
      : activeView === "tablet"
        ? DEFAULT_SM_WIDTH
        : DEFAULT_XS_WIDTH;

  useEffect(() => {
    setLayoutWidth(layoutWidthComputed);
  }, [layoutWidthComputed]);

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
    }, 50),
    [updateComponents],
  );

  const [copiedComponent, setCopiedComponent] = useState<ComponentType | null>(
    null,
  );
  const [copiedMultiComponent, setCopiedMultiComponent] = useState<
    ComponentType[] | null
  >(null);
  const [pasteCount, setPasteCount] = useState(0);

  useEffect(() => {
    if (isPreview) {
      resetZoom();
    }
  }, [isPreview, resetZoom]);

  const layout = useMemo(
    () => convertLayouts(components, isPreview),
    [components, isPreview],
  );

  const maxRows = layoutHeight / DEFAULT_ROWS_HEIGHT;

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
          name: comp.name,
          layout: {
            ...comp.layout,
            x: layoutItem.x,
            y: layoutItem.y,
            w: layoutItem.w / DEFAULT_STEP_SCALE, // Divide back to restore original size
            h: layoutItem.h / DEFAULT_STEP_SCALE, // Divide back to restore original size
            i: comp.id,
          },
          data: comp.data,
        };
      }
      return comp;
    });
    debouncedUpdateComponents(updatedComponents);
  };

  const onDrop = (layout: Layout[], layoutItem: Layout, _event: DragEvent) => {
    if (Object.keys(compState).length >= features.componentLimit) {
      setMessage({
        shown: true,
        message: `Bạn đã đạt giới hạn ${features.componentLimit} thành phần trên trang này. Vui lòng nâng cấp lên gói cao hơn để tiếp tục sử dụng!`,
        severity: "warning",
        duration: 5000,
      });
      return;
    }

    const componentInitType = getDropComponent(
      _event,
      layoutItem,
      maxRows,
    ) as ComponentInitType;
    if (_isEmpty(componentInitType)) return;

    const { type, data, width, height, name } = componentInitType;

    const id = uuid();
    const countTypeIndex = components.filter(
      (item) => item.type === type,
    ).length;
    const newComponent: ComponentType = {
      id,
      type,
      name: `${_upperFirst(name?.length ? name : type)} ${countTypeIndex + 1}`,
      data: type === "group" ? renewCompIds(data) : data,
      layout: {
        i: id,
        x: layoutItem.x,
        y: layoutItem.y,
        minH: 2,
        minW: 3,
        w: width,
        h: height,
      },
    };
    debouncedUpdateComponents([...components, newComponent]);
    setClickComp(id);
  };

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
        if (
          advancedTypes.includes(component.type) &&
          !features.advancedComponents
        ) {
          setMessage({
            shown: true,
            message:
              "Đây là thành phần trả phí, vui lòng nâng cấp lên gói cao hơn để sử dụng.",
            severity: "warning",
            duration: 5000,
          });
          return;
        }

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
      setCopiedMultiComponent(componentsToCopy);
      setPasteCount(0);
    } else if (clickComp != null) {
      const component = components.find((comp) => comp.id === clickComp);
      if (component) {
        setCopiedComponent(component);
        setPasteCount(0); // Reset paste count when copying a new component
      }
      setCopiedMultiComponent(null);
    }
    handleCloseContextMenu();
  };
  const handlePaste = () => {
    // Tính toán tổng số thành phần hiện tại trên trang
    const totalItems = Object.keys(compState).length;

    if (totalItems >= features.componentLimit) {
      setMessage({
        shown: true,
        message: `Bạn đã đạt giới hạn ${features.componentLimit} thành phần trên trang này. Vui lòng nâng cấp lên gói cao hơn để tiếp tục sử dụng!`,
        severity: "warning",
        duration: 5000,
      });
      return;
    }

    // Kiểm tra nếu có nhiều thành phần đã được sao chép để dán
    if (copiedMultiComponent && copiedMultiComponent.length > 0) {
      const pastedItems = Object.keys(
        extractCompState(copiedMultiComponent),
      ).length;
      const remainingCapacity = features.componentLimit - totalItems;

      // Nếu số thành phần cần dán vượt quá giới hạn
      if (pastedItems > remainingCapacity) {
        setMessage({
          shown: true,
          message: `Bạn chỉ có thể dán thêm tối đa ${remainingCapacity} thành phần trên trang này.`,
          severity: "warning",
          duration: 5000,
        });
        return;
      }

      const offsetIncrement = 5; // Khoảng cách mỗi lần dán
      const totalOffset = offsetIncrement * (pasteCount + 1);

      const newComponents = copiedMultiComponent.map((copiedComp) => {
        const newId = uuid();
        return {
          id: newId,
          type: copiedComp.type,
          name: `Bản sao của ${copiedComp.name}`,
          layout: {
            ...copiedComp.layout,
            x: copiedComp.layout.x + totalOffset,
            y: copiedComp.layout.y + totalOffset,
            i: newId,
          },
          data: renewCompIds(copiedComp.data),
        };
      });

      debouncedUpdateComponents([...components, ...newComponents]);
      setClickComp(null);
      setPasteCount(pasteCount + 1);
    } else if (copiedComponent) {
      const newId = uuid();
      const componentWidth = Math.round(
        copiedComponent.layout.w * DEFAULT_STEP_SCALE,
      );
      const componentHeight = Math.round(
        copiedComponent.layout.h * DEFAULT_STEP_SCALE,
      );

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
        name: `Bản sao của ${copiedComponent.name}`,
        layout: {
          ...copiedComponent.layout,
          x: newX,
          y: newY,
          i: newId,
        },
        data: renewCompIds(copiedComponent.data),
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

  useKeyboardShortcuts({
    selectedComponent,
    isPreview,
    handleCopy,
    handlePaste,
    handleDelete,
    handleUndo,
    handleRedo,
    handleSelectAll,
    setSelectedComponent,
  });

  // Thêm useEffect để xử lý phím mũi tên
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!clickComp || isPreview || isShowPopup) return;

      const layoutItem = layout.find((item) => item.i === clickComp);
      if (!layoutItem) return;

      let newX = layoutItem.x;
      let newY = layoutItem.y;

      // Đặt moveAmount là số nguyên
      let moveAmount = 1; // Di chuyển mặc định 1 đơn vị grid

      if (e.shiftKey) {
        moveAmount = 5; // Nếu giữ Shift, di chuyển 5 đơn vị
      }

      if (e.ctrlKey || e.metaKey) {
        moveAmount = 10; // Nếu giữ Ctrl (Windows) hoặc Command (Mac), di chuyển 10 đơn vị
      }

      // Nếu cả Shift và Ctrl/Command được giữ, ưu tiên di chuyển lớn hơn
      if (e.shiftKey && (e.ctrlKey || e.metaKey)) {
        moveAmount = 10; // Hoặc một giá trị lớn hơn tùy ý bạn
      }

      let shouldUpdate = false;

      switch (e.key) {
        case "ArrowUp":
          newY = Math.max(layoutItem.y - moveAmount, 0);
          shouldUpdate = true;
          e.preventDefault();
          break;
        case "ArrowDown":
          newY = layoutItem.y + moveAmount;
          shouldUpdate = true;
          e.preventDefault();
          break;
        case "ArrowLeft":
          newX = Math.max(layoutItem.x - moveAmount, 0);
          shouldUpdate = true;
          e.preventDefault();
          break;
        case "ArrowRight":
          newX = layoutItem.x + moveAmount;
          shouldUpdate = true;
          e.preventDefault();
          break;
        default:
          return; // Không xử lý các phím khác
      }

      if (shouldUpdate && (newX !== layoutItem.x || newY !== layoutItem.y)) {
        const newLayout = layout.map((item) =>
          item.i === clickComp ? { ...item, x: newX, y: newY } : item,
        );

        onLayoutChange(newLayout);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [clickComp, layout, onLayoutChange, isPreview]);

  const handleBgContext = (e: React.MouseEvent) => {
    if (isPreview) return;

    handleContextMenu(e, null);
    setSelectedComponent(null);
  };

  const onDragStart = useCallback(() => {
    handleCloseContextMenu();
    setIsDragging(true);
  }, [handleCloseContextMenu]);

  const onDragStop = (newListLayout: Layout[]) => {
    if (isPreview) return;
    setIsDragging(false);
    onLayoutChange(newListLayout);
  };

  const handleChangeViewType = (activeType: ViewType) => {
    setActiveView(activeType);
    resetZoom();
    if (window.location.hash) {
      const urlWithoutHash = window.location.href.split("#")[0];
      window.history.replaceState(null, document.title, urlWithoutHash);
    }
  };

  const handleGroup = () => {
    const newGroupComponent = createSelectionGroup(
      layout,
      components,
      multiSelectedComponents,
    );

    const filteredComponents = components.filter(
      (item) => !multiSelectedComponents.includes(item.id),
    );

    debouncedUpdateComponents([...filteredComponents, newGroupComponent]);
    setClickComp(newGroupComponent.id);
    handleCloseContextMenu();
    return newGroupComponent;
  };

  const handleReuseGroup = async () => {
    if (!features.componentReuse) {
      setMessage({
        shown: true,
        message:
          "Đây là tính năng trả phí, vui lòng nâng cấp lên gói cao hơn để sử dụng.",
        severity: "warning",
      });
      return;
    }

    const newGroupComponent = handleGroup();
    if (newGroupComponent.type !== "group") {
      setMessage({
        shown: true,
        message: "Thành phần đang chọn không hỗ trợ tái sử dụng.",
        severity: "error",
      });
      return;
    }
    try {
      await addGroupComponent(newGroupComponent);
      setRenewReuseAPI(true);
      handleCloseContextMenu();

      setMessage({
        shown: true,
        message: "Đã tái sử dụng phần đã chọn!",
        severity: "success",
      });
    } catch {
      setMessage({
        shown: true,
        message:
          "Có lỗi xảy ra, không thể tái sử dụng phần đã chọn. Vui lòng thử lại sao!",
        severity: "error",
      });
    }
  };

  const handleReuseSingleGroup = async () => {
    if (!features.componentReuse) {
      setMessage({
        shown: true,
        message:
          "Đây là tính năng trả phí, vui lòng nâng cấp lên gói cao hơn để sử dụng.",
        severity: "warning",
      });
      return;
    }

    const currentSelectGroup = components.find((c) => c.id === clickComp);
    if (!currentSelectGroup || currentSelectGroup.type !== "group") {
      setMessage({
        shown: true,
        message: "Thành phần đang chọn không hỗ trợ tái sử dụng.",
        severity: "error",
      });
      return;
    }
    try {
      const newReuseComp = {
        ...currentSelectGroup,
        id: uuid(),
        name: "Tái sử dụng 1 nhóm",
      };
      await addGroupComponent(newReuseComp);
      setRenewReuseAPI(true);
      handleCloseContextMenu();

      setMessage({
        shown: true,
        message: "Đã tái sử dụng một nhóm đã chọn!",
        severity: "success",
      });
    } catch {
      setMessage({
        shown: true,
        message:
          "Có lỗi xảy ra, không thể tái sử dụng phần đã chọn. Vui lòng thử lại sao!",
        severity: "error",
      });
    }
  };

  const handleUngroup = () => {
    const selectedGroup = components.find(
      (c) => c.id === clickComp && c.type === "group",
    );
    if (!selectedGroup) return;

    const filteredComponents = components.filter(
      (item) => item.id !== clickComp,
    );

    const newLayoutItems = createUngroupItems(selectedGroup);

    debouncedUpdateComponents([...filteredComponents, ...newLayoutItems]);
    handleCloseContextMenu();
  };

  const componentOptions = useMemo(
    () => convertComponentOptions(components),
    [components],
  );

  const [isLeave, setLeave] = React.useState(false);

  const gridItems = components.map((comp, index) => {
    const className = isPreview
      ? ""
      : `grid-item ${index === 0 ? "step-touch1" : ""} ${multiSelectedComponents.includes(comp.id) ? "step-group1" : ""} hover:outline hover:outline-2 hover:outline-blue-600 cursor-pointer bg-transparent ${
          comp.id === clickComp || multiSelectedComponents.includes(comp.id)
            ? "outline outline-2  outline-blue-600 show-arrow-resizable"
            : ""
        }`;

    return (
      <CustomGridItem
        title={comp.name}
        aria-label={comp.name}
        key={comp.id}
        id={`grid-item-${comp.id}`}
        onMouseLeave={() => setLeave(true)}
        onMouseEnter={() => setLeave(false)}
        className={className}
        onDoubleClick={(e) => {
          e.stopPropagation();

          if (
            advancedTypes.includes(comp.type) &&
            !features.advancedComponents
          ) {
            setMessage({
              shown: true,
              message:
                "Đây là thành phần trả phí, vui lòng nâng cấp lên gói cao hơn để sử dụng.",
              severity: "warning",
              duration: 5000,
            });
            return;
          }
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
        onClick={() => {
          setSelectedComponent(null);
          setClickComp(comp.id);
        }}
      >
        <ComponentRenderer
          component={comp}
          isEditMode={!isPreview}
          isPreview={isPreview}
          pageOptions={pageOptions}
          isMobile={activeView === "mobile"}
          isTablet={activeView === "tablet"}
        />
      </CustomGridItem>
    );
  });

  const transformScale = isPreview ? (gridWidth ?? 1) / DEFAULT_LG_WIDTH : zoom;

  const selectedComp = components.find((comp) => comp.id === selectedComponent);

  return (
    <div className={`flex flex-col flex-1 overflow-hidden step-touch2`}>
      <GridContainer
        isPreview={isPreview}
        handleBgContext={handleBgContext}
        handleBackgroundClick={handleBackgroundClick}
        gridRef={gridRef}
        layoutWidthComputed={layoutWidthComputed}
        layoutHeight={layoutHeight}
        transformScale={transformScale}
        layoutRef={layoutRef}
        layout={layout}
        maxRows={maxRows}
        onLayoutChange={onLayoutChange}
        onDrop={onDrop}
        onDragStart={onDragStart}
        onDragStop={onDragStop}
        isLeave={isLeave}
      >
        {gridItems}
      </GridContainer>

      <MenuItems
        contextMenu={contextMenu}
        handleCloseContextMenu={handleCloseContextMenu}
        handleEdit={handleEdit}
        bringToFront={bringToFront}
        sendBackward={sendBackward}
        handleCopy={handleCopy}
        handleGroup={handleGroup}
        handleReuseGroup={handleReuseGroup}
        handleReuseSingleGroup={handleReuseSingleGroup}
        handleUngroup={handleUngroup}
        isGroupItems={isGroupItems(components, clickComp)}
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
        pageOptions={pageOptions}
        componentOptions={componentOptions}
      />

      <LayoutToolbar
        onFit={handleFit}
        onChangeViewType={handleChangeViewType}
        onRedo={handleRedo}
        onUndo={handleUndo}
        canRedo={redoHistory.length > 0}
        canUndo={actionHistory.length > 0}
        activeView={activeView}
        isPreview={isPreview}
        totalComps={Object.keys(compState).length}
      />

      {!isPreview &&
        !isDragging &&
        selectedComponent === null &&
        !isShowPopup && (
          <Selecto
            container={layoutRef.current}
            selectableTargets={[".grid-item"]}
            hitRate={0}
            selectByClick={true}
            selectFromInside={false}
            ratio={0}
            toggleContinueSelect={["shift"]} // Added this line
            onSelect={(e) => {
              const selectedIds = e.selected.map(
                (el) => el.getAttribute("id")?.replace("grid-item-", "") || "",
              );
              if (selectedIds.length > 0) {
                const isShiftPressed = e.inputEvent.shiftKey;
                if (isShiftPressed) {
                  // Append to existing selection
                  setMultiSelectedComponents((prev) =>
                    Array.from(new Set([...prev, ...selectedIds])),
                  );
                } else {
                  // Replace with new selection
                  setMultiSelectedComponents(selectedIds);
                }
              } else if (!e.isDragStartEnd) {
                // Đã sửa ở đây
                // Clear selection nếu không có gì được chọn và không phải là drag start
                setMultiSelectedComponents([]);
              }
            }}
            onDragStart={(e) => {
              if (
                e.inputEvent.target.classList.contains("grid-item") &&
                multiSelectedComponents.includes(
                  e.inputEvent.target.getAttribute("data-grid-id") || "",
                )
              ) {
                e.stop();
              }
            }}
            onSelectEnd={(e) => {
              if (e.isDragStart) {
                e.inputEvent.preventDefault();
              }
              if (e.selected.length > 0) {
                setIsSelecting(true);
              }
            }}
            dragContainer={".layout-editor-detect"}
          />
        )}
    </div>
  );
};

export default memo(LayoutEditor);
