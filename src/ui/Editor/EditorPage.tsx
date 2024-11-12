"use client";

import React, { useEffect, useRef } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import { ComponentType } from "@/types/layout";
import { useRouter } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Backdrop, CircularProgress, Snackbar } from "@mui/material";
import html2canvas from "html2canvas-pro";
import { updateCoverAction } from "@/app/actions/projectActions";
import { ActiveEditorTab, ViewType } from "@/types/editor";
import MediaComponent from "@/ui/Editor/SidebarLeft/MediaComponent";
import { useProjectStore } from "@/stores/useProjectStore";
import { useSEOStore } from "@/stores/useSEOStore";
import { useComponentStore } from "@/stores/useComponentStore";

function EditorPage() {
  const router = useRouter();
  const gridRef = useRef<HTMLDivElement>(null);

  const { projectData, dataId, currentPage } = useProjectStore();

  // Lấy các trạng thái và hành động từ useComponentStore
  const {
    lgComponents,
    smComponents,
    xsComponents,
    activeView,
    showPreview,
    selectedComponent,
    activeTab,
    isProjectSettingsOpen,
    showMessage,
    setLgComponents,
    setSmComponents,
    setXsComponents,
    setActiveView,
    setShowPreview,
    setSelectedComponent,
    setActiveTab,
    setIsProjectSettingsOpen,
    setShowMessage,
    handleSyncClick,
  } = useComponentStore();

  // Mapping các components dựa trên activeView
  const componentsMap: Record<ViewType, ComponentType[]> = {
    desktop: lgComponents,
    tablet: smComponents,
    mobile: xsComponents,
  };

  const setComponentsMap: Record<
    ViewType,
    (components: ComponentType[]) => void
  > = {
    desktop: setLgComponents,
    tablet: setSmComponents,
    mobile: setXsComponents,
  };

  const currentComponents = componentsMap[activeView];
  const setCurrentComponents = setComponentsMap[activeView];

  // Lấy hàm setDataSEO từ useSEOStore
  const setDataSEO = useSEOStore((state) => state.setDataSEO);

  // Cập nhật SEO khi currentPage hoặc currentComponents thay đổi
  useEffect(() => {
    if (currentPage && projectData && currentComponents) {
      setDataSEO(projectData, currentPage, currentComponents);
    }
  }, [setDataSEO, projectData, currentPage, currentComponents]);

  // Nếu không có dữ liệu project hoặc page, không hiển thị gì
  if (!projectData || !dataId || !currentPage) return null;

  const { projectId, pageId } = dataId;

  // Hàm tạo ảnh thumbnail
  const createThumbnail = async () => {
    if (gridRef.current) {
      const canvas = await html2canvas(gridRef.current, { useCORS: true });
      canvas.toBlob(async (blob) => {
        if (blob) {
          await updateCoverAction(projectId, projectData.id, blob);
        }
      }, "image/png");
    }
  };

  // Hàm xử lý xem trước
  const handlePreview = () => {
    setShowPreview(true);
    setSelectedComponent(null);
  };

  // Hàm xử lý chỉnh sửa
  const handleEdit = () => {
    setShowPreview(false);
  };

  // Tìm component được chọn
  const selectedComp =
    selectedComponent !== null
      ? currentComponents.find((comp) => comp.id === selectedComponent) || null
      : null;

  // Hàm xử lý toggle tab
  const handleToggleTab = (tab: ActiveEditorTab) => {
    setActiveTab(activeTab === tab ? null : tab);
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

  // Hàm đóng thông báo
  const handleCloseMessage = () => {
    setShowMessage({ ...showMessage, shown: false, shownBackdrop: false });
  };

  // Hàm đặt view hiện tại
  const handleSetActiveView = (view: ViewType) => {
    setActiveView(view);
    setSelectedComponent(null);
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
        isSettingsOpen={isProjectSettingsOpen}
        setIsSettingsOpen={setIsProjectSettingsOpen}
        setShowMessage={setShowMessage}
      />

      {/* Nội dung chính */}
      <div className="flex flex-grow overflow-hidden relative">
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
          setSelectedComponent={setSelectedComponent}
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
