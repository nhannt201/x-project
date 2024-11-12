"use client";

import React, { useEffect, useRef, useState } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import { ComponentType, LayoutResponsive } from "@/types/layout";
import { useRouter } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import html2canvas from "html2canvas-pro";
import { updateCoverAction } from "@/app/actions/projectActions";
import { ActiveEditorTab, ViewType } from "@/types/editor";
import MediaComponent from "@/ui/Editor/SidebarLeft/MediaComponent";
import { useProjectContext } from "@/contexts/ProjectContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { useSEOStore } from "@/stores/useSEOStore";

// Hàm khởi tạo các components, đảm bảo các key luôn là mảng
const initializeComponents = (data: LayoutResponsive): LayoutResponsive => {
  const lg = Array.isArray(data.lg) ? data.lg : [];
  const sm = Array.isArray(data.sm) && data.sm.length > 0 ? data.sm : lg;
  const xs = Array.isArray(data.xs) && data.xs.length > 0 ? data.xs : lg;
  return { lg, sm, xs };
};

function EditorPage() {
  const gridRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const { projectData, dataId, currentPage } = useProjectContext();
  const { pageId, projectId } = dataId;

  const setShowMessage = useMessageStore((state) => state.setMessage);
  const setSEOData = useSEOStore((state) => state.setDataSEO);

  const [lgComponents, setLgComponents] = useState<ComponentType[]>(
    initializeComponents(currentPage.data || {}).lg,
  );
  const [smComponents, setSmComponents] = useState<ComponentType[]>(
    initializeComponents(currentPage.data || {}).sm,
  );
  const [xsComponents, setXsComponents] = useState<ComponentType[]>(
    initializeComponents(currentPage.data || {}).xs,
  );

  const [activeView, setActiveView] = useState<ViewType>("desktop");

  const [showPreview, setShowPreview] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<ActiveEditorTab>(null);
  const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);

  // Mapping các components và setState tương ứng với view hiện tại
  const componentsMap: Record<ViewType, ComponentType[]> = {
    desktop: lgComponents,
    tablet: smComponents,
    mobile: xsComponents,
  };

  const setComponentsMap: Record<
    ViewType,
    React.Dispatch<React.SetStateAction<ComponentType[]>>
  > = {
    desktop: setLgComponents,
    tablet: setSmComponents,
    mobile: setXsComponents,
  };

  const currentComponents = componentsMap[activeView];
  const setCurrentComponents = setComponentsMap[activeView];

  useEffect(() => {
    setSEOData(projectData, currentPage, currentComponents);
  }, [currentComponents, currentPage, projectData]);

  // Hàm tạo images
  const createThumbnail = async () => {
    if (gridRef.current) {
      const canvas = await html2canvas(gridRef.current, { useCORS: true });
      canvas.toBlob(async (blob) => {
        if (blob) {
          await updateCoverAction(projectId, projectData.cover?.id, blob);
        }
      }, "image/png");
    }
  };

  const handlePreview = () => {
    setShowPreview(true);
    setSelectedComponent(null);
  };

  const handleEdit = () => {
    setShowPreview(false);
  };

  // Tìm component được chọn
  const selectedComp =
    selectedComponent !== null
      ? currentComponents.find((comp) => comp.id === selectedComponent) || null
      : null;

  const handleToggleTab = (tab: ActiveEditorTab) => {
    setActiveTab((prev) => (prev === tab ? null : tab));
    setSelectedComponent(null);
  };

  // Hàm lưu dữ liệu
  const handleSave = async () => {
    try {
      setShowMessage({ shownBackdrop: true });
      await createThumbnail();
      await saveComponentsAction(pageId, projectId, {
        data: { lg: lgComponents, sm: smComponents, xs: xsComponents },
      });
      router.refresh();
      setShowMessage({
        shown: true,
        shownBackdrop: false,
        message: "Đã lưu bản nháp mới!",
        severity: "success",
      });
    } catch (error) {
      console.error("Error saving components:", error);
      setShowMessage({
        shown: true,
        shownBackdrop: false,
        message: "Lưu thất bại!",
        severity: "error",
      });
    }
  };

  const handleSelectedComponent = (id: string | null) => {
    setActiveTab(null);
    setSelectedComponent(id);
  };

  // Đồng bộ sm và xs với lg
  const handleSyncClick = () => {
    setSmComponents([...lgComponents]);
    setXsComponents([...lgComponents]);
  };

  // Đặt view hiện tại
  const handleSetActiveView = (view: ViewType) => {
    setActiveView(view);
    setSelectedComponent(null);
  };

  return (
    <div className="flex flex-col h-screen w-full">
      {/* Header */}
      <Header
        showPreview={showPreview}
        handlePreview={handlePreview}
        handleEdit={handleEdit}
        handleSave={handleSave}
        isSettingsOpen={isProjectSettingsOpen}
        setIsSettingsOpen={setIsProjectSettingsOpen}
      />

      {/* Nội dung chính */}
      <div className={`flex flex-grow  overflow-hidden relative`}>
        {!showPreview && (
          <>
            <FixedIconSidebar
              activeTab={activeTab}
              onToggleTab={handleToggleTab}
            />

            {activeTab === "pageList" && !selectedComp && (
              <Collapsed onToggle={() => setActiveTab(null)}>
                <PageList />
              </Collapsed>
            )}

            {activeTab === "components" && !selectedComp && (
              <Collapsed onToggle={() => setActiveTab(null)}>
                <ListComponent />
              </Collapsed>
            )}

            {activeTab === "media" && !selectedComp && (
              <Collapsed onToggle={() => setActiveTab(null)}>
                <MediaComponent />
              </Collapsed>
            )}
          </>
        )}

        <LayoutEditor
          components={currentComponents}
          setComponents={setCurrentComponents}
          setSelectedComponent={handleSelectedComponent}
          selectedComponent={selectedComponent}
          gridRef={gridRef}
          isOpenProjectSetting={isProjectSettingsOpen}
          isOpenTab={activeTab !== null}
          activeView={activeView}
          setActiveView={handleSetActiveView}
          onSyncClick={handleSyncClick}
          isPreview={showPreview}
        />
      </div>
    </div>
  );
}

export default EditorPage;
