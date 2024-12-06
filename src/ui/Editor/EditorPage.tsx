"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import { ComponentType } from "@/types/layout";
import { saveComponentsAction } from "@/actions/pageActions";
import html2canvas from "html2canvas-pro";
import { getProjectStorage, updateCoverAction } from "@/actions/projectActions";
import { ActiveEditorTab, ViewType } from "@/types/editor";
import PexelsComponent from "@/ui/Editor/SidebarLeft/PexelsComponent";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { useSEOStore } from "@/stores/useSEOStore";
import { useCommonState } from "@/stores/useCommonState";
import MediaComponent from "@/ui/Editor/SidebarLeft/MediaComponent";
import { useActiveViewStore } from "@/stores/useActiveViewStore";
import { usePageStore } from "@/stores/usePageStore";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import ErrorFallback from "@/ui/Shared/ErrorFallback";
import useComponentsStore from "@/stores/useComponentsStore";
import { encryptData } from "@/utils/rsaClientUtils";
import { useUserContext } from "@/contexts/UserContext";
import { decryptHook } from "@/utils/clientEncryption";
import dynamic from "next/dynamic";
import LayoutEditorSkeleton from "@/ui/Editor/Layout/LayoutEditorSkeleton";
import { useStorageStore } from "@/stores/useStorageStore";
import { useRouter } from "next/navigation";

const LayoutEditor = dynamic(() => import("@/ui/Editor/Layout/LayoutEditor"), {
  loading: () => <LayoutEditorSkeleton />,
  ssr: false,
});

function EditorPage() {
  const gridRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  const { publicKey } = useUserContext();

  const { data } = useProjectContext();

  const { projectData, dataId, currentPage } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const { pageId, projectId } = dataId;

  const setEdited = usePageStore((state) => state.setEdited);
  const edited = usePageStore((state) => state.edited);

  const setShowMessage = useMessageStore((state) => state.setMessage);
  const setSEOData = useSEOStore((state) => state.setDataSEO);
  const setShowPopup = useCommonState((state) => state.setShowPopup);
  const setIsSaveDraft = usePageStore((state) => state.setIsSaveDraft);

  const lgComponents = useComponentsStore((state) => state.lgComponents);
  const smComponents = useComponentsStore((state) => state.smComponents);
  const xsComponents = useComponentsStore((state) => state.xsComponents);

  const activeView = useActiveViewStore((state) => state.activeView);

  const setProjectStorage = useStorageStore((state) => state.setProjectStorage);

  const message = useMessageStore((state) => state.message);
  const setMessage = useMessageStore((state) => state.setMessage);

  useEffect(() => {
    if (message.shownBackdrop) {
      setMessage({ shownBackdrop: false });
    }
  }, []);

  const [showPreview, setShowPreview] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<ActiveEditorTab>("pageList");

  // Thêm trạng thái để theo dõi quá trình lưu
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Mapping các components và setState tương ứng với view hiện tại
  const componentsMap: Record<ViewType, ComponentType[]> = {
    desktop: lgComponents,
    tablet: smComponents,
    mobile: xsComponents,
  };

  const currentComponents = componentsMap[activeView];

  useEffect(() => {
    setSEOData(projectData, currentPage, currentComponents);
  }, [currentComponents, currentPage, projectData]);

  // Hàm tạo images
  const createThumbnail = async () => {
    if (gridRef.current) {
      const canvas = await html2canvas(gridRef.current, { useCORS: true });
      canvas.toBlob(async (blob) => {
        if (blob) {
          await updateCoverAction(projectId, blob);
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

  // Hàm lưu dữ liệu với kiểm tra trạng thái isSaving
  const handleSave = async () => {
    if (isSaving) {
      // Nếu đang lưu, không làm gì cả
      return;
    }

    if (!edited) {
      setShowMessage({
        message: "Chưa có chỉnh sửa nào mới để lưu!",
        shown: true,
        severity: "warning",
      });

      return;
    }

    setIsSaving(true); // Đặt trạng thái đang lưu
    try {
      setShowMessage({
        shownBackdrop: true,
        backDropMessage: "Đang lưu bản nháp mới...",
      });

      const data = encryptData(publicKey, {
        data: { lg: lgComponents, sm: smComponents, xs: xsComponents },
      });

      await saveComponentsAction(pageId, projectId, data);

      setShowMessage({
        shown: true,
        shownBackdrop: false,
        message: "Đã lưu bản nháp mới!",
        severity: "success",
      });

      // bat dong bo sync khong can doi.

      await createThumbnail();
      router.refresh();

      const projectStorage = await getProjectStorage();
      setProjectStorage(projectStorage);

      setIsSaveDraft(true);
      setEdited(false);
    } catch {
      setShowMessage({
        shown: true,
        shownBackdrop: false,
        message:
          "Đã xảy ra sự cố, không thể lưu bản nháp ngay bây giờ. Vui lòng thử lại sau!",
        severity: "error",
      });
    } finally {
      setIsSaving(false); // Đặt lại trạng thái sau khi lưu xong
    }
  };

  const handleSelectedComponent = (id: string | null) => {
    setSelectedComponent(id);
    setShowPopup(!!id);
  };

  return (
    <div className="flex flex-col h-screen w-full">
      {/* Header */}
      <Header
        showPreview={showPreview}
        handlePreview={handlePreview}
        handleEdit={handleEdit}
        handleSave={handleSave}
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

            {activeTab === "pexels" && !selectedComp && (
              <Collapsed onToggle={() => setActiveTab(null)}>
                <PexelsComponent />
              </Collapsed>
            )}

            {activeTab === "media" && !selectedComp && (
              <Collapsed onToggle={() => setActiveTab(null)}>
                <MediaComponent />
              </Collapsed>
            )}
          </>
        )}
        <ErrorBoundary errorComponent={ErrorFallback}>
          <LayoutEditor
            setSelectedComponent={handleSelectedComponent}
            selectedComponent={selectedComponent}
            gridRef={gridRef}
            isPreview={showPreview}
          />
        </ErrorBoundary>
      </div>
    </div>
  );
}

export default EditorPage;
