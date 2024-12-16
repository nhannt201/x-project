import React, { useEffect, useRef, useState } from "react";
import {
  MdClose,
  MdViewColumn,
  MdViewStream,
  MdFullscreen,
  MdFullscreenExit,
} from "react-icons/md";
import Tooltip from "@mui/material/Tooltip";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import ComponentEditor from "@/ui/Components/ComponentEditor";
import { ComponentData, ComponentOption, ComponentType } from "@/types/layout";
import ComponentRenderer from "@/ui/Components/ComponentRenderer";
import FlowEditor from "./FlowEditor";
import EffectEditor from "./EffectEditor";
import AdvancedEditor from "./AdvancedEditor";
import { PageOption } from "@/types/page";
import { NONE_COMPS } from "@/utils/constant";
import { usePageStore } from "@/stores/usePageStore";
import { useCommonState } from "@/stores/useCommonState";
import { useTour } from "@reactour/tour";
import { compEditSteps } from "@/utils/guideSteps";
import { getFontClass } from "@/utils/fontUltils";

interface PopupProps {
  isPopupOpen: boolean;
  selectedComp: ComponentType | undefined;
  setSelectedComponent: (id: string | null) => void;
  setComponents: (component: ComponentType[]) => void;
  containerWidth: number;
  components: ComponentType[];
  pageOptions: PageOption[];
  componentOptions: ComponentOption[];
}

const Popup: React.FC<PopupProps> = ({
  isPopupOpen,
  selectedComp,
  setSelectedComponent,
  setComponents,
  containerWidth,
  components,
  pageOptions,
  componentOptions,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [selectedCompTemp, setComponentTemp] = useState<
    ComponentType | undefined
  >(selectedComp);
  const { font } = usePageStore((state) => state.config);
  const { setIsOpen, setSteps, setCurrentStep, isOpen: isOpenTour } = useTour();

  const [isVerticalLayout, setIsVerticalLayout] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");

  const setShowPopup = useCommonState((state) => state.setShowPopup);

  const isNoneComponent = NONE_COMPS.includes(selectedComp?.type ?? "");
  const [activeTab, setActiveTab] = useState<
    "general" | "flow" | "effect" | "advanced"
  >("general");

  // Reset state when popup opens
  useEffect(() => {
    if (isPopupOpen) {
      setIsVerticalLayout(false);
      setIsFullScreen(false);
      setActiveTab(isNoneComponent ? "flow" : "general");
    }
  }, [isPopupOpen]);

  const handleClose = () => {
    setSelectedComponent(null);
    setShowPopup(false);
  };

  // Close popup when clicking outside
  useEffect(() => {
    if (isOpenTour) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSelectedComponent]);

  useEffect(() => {
    setComponentTemp(selectedComp);
  }, [selectedComp]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedEditComp");
    if (!tourCompleted && isPopupOpen) {
      if (setSteps) {
        setSteps(compEditSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedEditComp", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, isOpenTour]);

  if (!isPopupOpen || !selectedCompTemp) return null;

  const popupContainerClasses = `
    ${
      isFullScreen
        ? "fixed inset-0 w-full h-full mx-0 my-0 max-w-none max-h-none flex flex-col"
        : "w-full  rounded-lg  max-w-5xl mx-4 sm:mx-0 max-h-[90vh] flex flex-col"
    }
    bg-white shadow-lg z-50 overflow-hidden
  `;

  const quickColors: { name: string; color: string }[] = [
    { name: "Màu Bạc", color: "#d4d4d8" },
    { name: "Đen", color: "#000000" },
    { name: "Xanh", color: "#1d4ed8" },
    { name: "Đỏ", color: "#ef4444" },
    { name: "Xanh Lá Cây", color: "#10b981" },
    { name: "Vàng", color: "#f59e0b" },
    { name: "Tím", color: "#8b5cf6" },
    { name: "Hồng", color: "#ec4899" },
    { name: "Xám", color: "#6b7280" },
    { name: "Cam", color: "#f97316" },
    { name: "Nâu", color: "#a16207" },
    { name: "Xanh Biển", color: "#0369a1" },
    { name: "Trắng", color: "#ffffff" },
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"></div>

      {/* Popup Container */}
      <div
        ref={popupRef}
        className={popupContainerClasses}
        style={
          !isFullScreen
            ? { minHeight: "400px" } // Always have minHeight when not fullscreen
            : {}
        }
      >
        {/* Header with Controls */}
        <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Chỉnh sửa thành phần</h2>
          <div className="flex items-center space-x-2 step-compEdit0">
            {/* Layout Toggle Button */}
            <Tooltip title={"Chuyển đổi bố cục"} disableInteractive>
              <button
                className="text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setIsVerticalLayout(!isVerticalLayout)}
                aria-label="Chuyển đổi bố cục"
              >
                {isVerticalLayout ? (
                  <MdViewColumn size={24} />
                ) : (
                  <MdViewStream size={24} />
                )}
              </button>
            </Tooltip>
            {/* Fullscreen Toggle Button */}
            <Tooltip title={"Chuyển đổi toàn màn hình"} disableInteractive>
              <button
                className="text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setIsFullScreen(!isFullScreen)}
                aria-label="Chuyển đổi toàn màn hình"
              >
                {isFullScreen ? (
                  <MdFullscreenExit size={24} />
                ) : (
                  <MdFullscreen size={24} />
                )}
              </button>
            </Tooltip>
            {/* Close Button */}
            <button
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
              onClick={handleClose}
              aria-label="Đóng cửa sổ sửa"
            >
              <MdClose size={24} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <PanelGroup
            key={isPopupOpen ? "open" : "closed"} // Add key to reset panel size
            direction={isVerticalLayout ? "vertical" : "horizontal"}
            className={`flex-1 flex ${!isVerticalLayout ? "min-h-[70vh]" : ""}`}
          >
            {/* Panel 1 */}
            <Panel
              defaultSize={50}
              className={`relative flex flex-col ${
                !isVerticalLayout ? "min-h-[70vh]" : ""
              }`}
            >
              <div className="flex items-center p-4 bg-gray-100 space-x-4 step-compEdit1">
                {/* Chọn màu nền */}
                <div className="flex items-center">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="border rounded w-7"
                  />
                </div>

                {/* Các nút chọn màu nhanh */}
                <div className="flex items-center space-x-2">
                  {quickColors.map((qc) => (
                    <button
                      key={qc.name}
                      onClick={() => setBackgroundColor(qc.color)}
                      className={`w-6 h-6 rounded-full border-2 ${
                        backgroundColor.toLowerCase() === qc.color.toLowerCase()
                          ? "border-black"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: qc.color }}
                      title={qc.name}
                    ></button>
                  ))}
                </div>
              </div>

              {/* Nội dung chính */}
              <div
                className={`p-4 h-full overflow-y-auto ${getFontClass(font)} flex justify-center`}
                style={{ backgroundColor }}
              >
                <ComponentRenderer
                  component={selectedCompTemp}
                  isEditPopup={true}
                  containerWidth={containerWidth}
                  pageOptions={pageOptions}
                />
              </div>
            </Panel>

            {/* Gutter */}
            <PanelResizeHandle
              className={`step-compEdit5 flex items-center justify-center bg-gray-300 ${
                isVerticalLayout
                  ? "h-2 cursor-row-resize"
                  : "w-2 cursor-col-resize"
              } hover:bg-gray-400 transition-colors duration-200`}
            ></PanelResizeHandle>

            {/* Panel 2 */}
            <Panel
              defaultSize={50}
              className={`relative flex flex-col ${
                !isVerticalLayout ? "min-h-[70vh]" : ""
              }`}
            >
              <div className="p-4 h-full overflow-y-auto overflow-x-hidden flex flex-col">
                {/* Tabs */}
                <div className="mb-4 border-b border-gray-200">
                  <nav className="flex space-x-4">
                    {!isNoneComponent && (
                      <button
                        className={`px-3 py-2 font-medium text-sm ${
                          activeTab === "general"
                            ? "border-b-2 border-blue-500 text-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                        onClick={() => setActiveTab("general")}
                      >
                        Chung
                      </button>
                    )}
                    <button
                      className={`step-compEdit2 px-3 py-2 font-medium text-sm ${
                        activeTab === "flow"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                      onClick={() => setActiveTab("flow")}
                    >
                      Luồng
                    </button>
                    <button
                      className={`step-compEdit3 px-3 py-2 font-medium text-sm ${
                        activeTab === "effect"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                      onClick={() => setActiveTab("effect")}
                    >
                      Hiệu ứng
                    </button>
                    <button
                      className={`step-compEdit4 px-3 py-2 font-medium text-sm ${
                        activeTab === "advanced"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                      onClick={() => setActiveTab("advanced")}
                    >
                      Nâng cao
                    </button>
                  </nav>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  {activeTab === "general" && !isNoneComponent && (
                    <ComponentEditor
                      component={selectedCompTemp}
                      pageOptions={pageOptions}
                      editComponent={(newProps) => {
                        if (selectedCompTemp) {
                          setComponentTemp({
                            ...selectedCompTemp,
                            ...newProps,
                          });
                        }
                      }}
                    />
                  )}
                  {activeTab === "flow" && (
                    <FlowEditor
                      componentOptions={componentOptions}
                      pageOptions={pageOptions}
                      data={selectedCompTemp.data}
                      updateData={(newProps) => {
                        if (selectedCompTemp) {
                          setComponentTemp({
                            ...selectedCompTemp,
                            data: {
                              ...selectedCompTemp.data,
                              ...newProps,
                            } as unknown as ComponentData,
                          });
                        }
                      }}
                    />
                  )}
                  {activeTab === "effect" && (
                    <EffectEditor
                      data={selectedCompTemp.data}
                      updateData={(newProps) => {
                        if (selectedCompTemp) {
                          setComponentTemp({
                            ...selectedCompTemp,
                            data: {
                              ...selectedCompTemp.data,
                              ...newProps,
                            } as unknown as ComponentData,
                          });
                        }
                      }}
                    />
                  )}
                  {activeTab === "advanced" && (
                    <AdvancedEditor
                      data={selectedCompTemp}
                      updateData={(newProps) => {
                        if (selectedCompTemp) {
                          setComponentTemp({
                            ...selectedCompTemp,
                            ...newProps,
                          });
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Panel>
          </PanelGroup>
        </div>

        <div className="sticky bottom-0 p-4 border-t border-gray-200 bg-white z-10">
          <div className="flex justify-end">
            <button
              className="text-gray-500 hover:text-gray-700 px-4 py-2 rounded mr-2 focus:outline-none"
              onClick={handleClose}
            >
              Đóng
            </button>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 focus:outline-none"
              onClick={() => {
                if (selectedCompTemp) {
                  const listComps = components.map((comp) =>
                    comp.id === selectedCompTemp.id ? selectedCompTemp : comp,
                  );
                  setComponents(listComps);
                  handleClose();
                }
              }}
            >
              Cập nhật
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup;
