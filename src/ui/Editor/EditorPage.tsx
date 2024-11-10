"use client";

import React, { useRef, useState } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import {
  ComponentType,
  DataSEO,
  LayoutResponsive,
  TextType,
} from "@/types/layout";
import { Project } from "@/types/project";
import { useParams, useRouter } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Backdrop, CircularProgress, Snackbar } from "@mui/material";
import html2canvas from "html2canvas-pro";
import { updateCoverAction } from "@/app/actions/projectActions";
import { ActiveEditorTab, ViewType } from "@/types/editor";
import MediaComponent from "@/ui/Editor/SidebarLeft/MediaComponent";
import { convertPageOptions, MAIN_DOMAIN } from "@/utils/projectUltils";

// Hàm khởi tạo các components, đảm bảo các key luôn là mảng
const initializeComponents = (data: LayoutResponsive): LayoutResponsive => {
  const lg = Array.isArray(data.lg) ? data.lg : [];
  const sm = Array.isArray(data.sm) && data.sm.length > 0 ? data.sm : lg;
  const xs = Array.isArray(data.xs) && data.xs.length > 0 ? data.xs : lg;
  return { lg, sm, xs };
};

function EditorPage({ projectData }: { projectData: Project }) {
  const { pageId, projectId } = useParams<{
    pageId: string;
    projectId: string;
  }>();
  const router = useRouter();
  const { default_page, page_layouts, cover, domain, subdomain } = projectData;

  const currentDomain = domain
    ? `https://${domain}`
    : `https://${subdomain}.uyu.vn`;

  const currentPage =
    page_layouts.find((p) => p.documentId === pageId) ?? default_page;

  // Tách riêng useState cho từng layout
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
  const [showMessage, setShowMessage] = useState<{
    shown?: boolean;
    shownBackdrop?: boolean;
    message?: string;
    severity?: "success" | "info" | "warning" | "error";
  }>({ shown: false, shownBackdrop: false, message: "" });

  const gridRef = useRef<HTMLDivElement>(null);

  // Hàm tạo images
  const createThumbnail = async () => {
    if (gridRef.current) {
      const canvas = await html2canvas(gridRef.current, { useCORS: true });
      canvas.toBlob(async (blob) => {
        if (blob) {
          await updateCoverAction(projectId, cover?.id, blob);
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

  const handleCloseMessage = () => {
    setShowMessage((prev) => ({ ...prev, shown: false, shownBackdrop: false }));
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

  const dataSEO: DataSEO = {
    siteName: projectData.name,
    title: currentPage.config.title,
    path: currentPage.config.path,
    description: currentPage.config.description ?? "",
    keywords: currentPage.config.keywords,
    content: currentComponents
      .filter((comp) => comp.type === "text")
      .map((comp) => (comp.data as TextType).content)
      .join(" "),
    hasThumbnail: Boolean(
      currentPage.config.thumbnailUrl || currentPage.config.avatarUrl,
    ),
    hasFavicon: projectData.favicon !== null,
    domain: projectData.domain || projectData.subdomain + "." + MAIN_DOMAIN,
    isIndexable: projectData.config.is_show_search_engine,
  };

  return (
    <div className="flex flex-col h-screen w-full">
      {/* Backdrop khi đang lưu */}
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={Boolean(showMessage.shownBackdrop)}
      >
        <div className="flex items-center space-x-2">
          <CircularProgress color="inherit" />
          <span>Đang lưu...</span>
        </div>
      </Backdrop>

      {/* Header */}
      <Header
        showPreview={showPreview}
        handlePreview={handlePreview}
        handleEdit={handleEdit}
        handleSave={handleSave}
        pageName={currentPage.config.title}
        projectData={projectData}
        isSettingsOpen={isProjectSettingsOpen}
        setIsSettingsOpen={setIsProjectSettingsOpen}
        setShowMessage={setShowMessage}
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
                <PageList
                  data={page_layouts || []}
                  pageDefault={default_page}
                />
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
          pageData={currentPage}
          gridRef={gridRef}
          isOpenProjectSetting={isProjectSettingsOpen}
          isOpenTab={activeTab !== null}
          activeView={activeView}
          setActiveView={handleSetActiveView}
          onSyncClick={handleSyncClick}
          isPreview={showPreview}
          font={currentPage.config.font}
          pageOptions={convertPageOptions(page_layouts || [])}
          currentDomain={currentDomain}
          dataSEO={dataSEO}
        />
      </div>

      {/* Snackbar thông báo */}
      {!showPreview && (
        <Snackbar
          open={showMessage.shown}
          autoHideDuration={2500}
          onClose={handleCloseMessage}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={handleCloseMessage}
            severity={showMessage.severity}
            sx={{ width: "100%" }}
          >
            {showMessage.message}
          </Alert>
        </Snackbar>
      )}
    </div>
  );
}

export default EditorPage;
