import React, { useEffect, useRef, useState } from "react";
import {
  MdClose,
  MdViewColumn,
  MdViewStream,
  MdFullscreen,
  MdFullscreenExit,
} from "react-icons/md";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import ComponentEditor from "../Components/ComponentEditor";
import { ComponentData, ComponentType, FlowType } from "@/types/layout";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";
import FlowEditor from "@/ui/Editor/Components/Editors/FlowEditor";
import EffectEditor from "@/ui/Editor/Components/Editors/EffectEditor";

interface PopupProps {
  isPopupOpen: boolean;
  selectedComp: ComponentType | undefined;
  setSelectedComponent: (id: string | null) => void;
  setComponents: (component: ComponentType[]) => void;
  containerWidth: number;
  components: ComponentType[];
  font: string | undefined;
}

const Popup: React.FC<PopupProps> = ({
  isPopupOpen,
  selectedComp,
  setSelectedComponent,
  setComponents,
  containerWidth,
  components,
  font,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [selectedCompTemp, setComponentTemp] = useState<
    ComponentType | undefined
  >(selectedComp);

  const [isVerticalLayout, setIsVerticalLayout] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const [activeTab, setActiveTab] = useState<"general" | "flow" | "effect">(
    "general",
  );

  // Reset state when popup opens
  useEffect(() => {
    if (isPopupOpen) {
      setIsVerticalLayout(false);
      setIsFullScreen(false);
      setActiveTab("general");
    }
  }, [isPopupOpen]);

  // Close popup when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setSelectedComponent(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSelectedComponent]);

  // Update temp component when selectedComp changes
  useEffect(() => {
    setComponentTemp(selectedComp);
  }, [selectedComp]);

  if (!isPopupOpen || !selectedCompTemp) return null;

  const popupContainerClasses = `
    ${
      isFullScreen
        ? "fixed inset-0 w-full h-full mx-0 my-0 max-w-none max-h-none flex flex-col"
        : "w-full max-w-5xl mx-4 sm:mx-0 max-h-[90vh] flex flex-col"
    }
    bg-white rounded-lg shadow-lg z-50 overflow-hidden
  `;

  const generateFlowDescription = (component: FlowType) => {
    const { triggerType, actionType } = component;
    let description = "";

    if (triggerType === "onClick") {
      description += "Khi nhấn vào thành phần, ";
    } else if (triggerType === "onDoubleClick") {
      description += "Khi double click vào thành phần, ";
    } else {
      return null;
    }

    switch (actionType) {
      case "openPage":
        description += `sẽ mở trang "${component.url}"`;
        description += component.openInNewTab ? " trong tab mới." : ".";
        break;
      case "sendEmail":
        description += `sẽ mở trình gửi email đến "${component.emailAddress}".`;
        break;
      case "makeCall":
        description += `sẽ gọi điện đến số "${component.phoneNumber}".`;
        break;
      default:
        description = "";
        break;
    }

    return description;
  };

  const componentData = selectedCompTemp.data as FlowType;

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
          <div className="flex items-center space-x-2">
            {/* Layout Toggle Button */}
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
            {/* Fullscreen Toggle Button */}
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
            {/* Close Button */}
            <button
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
              onClick={() => setSelectedComponent(null)}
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
              <div
                className={`p-4 h-full overflow-y-auto  font-${font || " sans"}`}
              >
                <ComponentRenderer
                  component={selectedCompTemp}
                  isEditPopup={true}
                  containerWidth={containerWidth}
                />
              </div>
            </Panel>

            {/* Gutter */}
            <PanelResizeHandle
              className={`flex items-center justify-center bg-gray-300 ${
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
                    <button
                      className={`px-3 py-2 font-medium text-sm ${
                        activeTab === "flow"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                      onClick={() => setActiveTab("flow")}
                    >
                      Luồng
                    </button>
                    <button
                      className={`px-3 py-2 font-medium text-sm ${
                        activeTab === "effect"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                      onClick={() => setActiveTab("effect")}
                    >
                      Hiệu ứng
                    </button>
                  </nav>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto">
                  {activeTab === "general" && (
                    <ComponentEditor
                      component={selectedCompTemp}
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
                      data={selectedCompTemp.data}
                      updateData={(newProps) => {
                        if (selectedCompTemp) {
                          setComponentTemp({
                            ...selectedCompTemp,
                            data: {
                              ...selectedCompTemp.data,
                              ...newProps,
                            },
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
                            },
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
          {componentData.actionType !== "none" &&
            componentData.actionType &&
            generateFlowDescription(selectedCompTemp as FlowType) && (
              <div className="text-sm text-gray-600 mb-2">
                {generateFlowDescription(selectedCompTemp as FlowType)}
              </div>
            )}
          <div className="flex justify-end">
            <button
              className="text-gray-500 hover:text-gray-700 px-4 py-2 rounded mr-2 focus:outline-none"
              onClick={() => setSelectedComponent(null)}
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
                  setSelectedComponent(null);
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
