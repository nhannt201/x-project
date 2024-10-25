'use client';

import React, { useRef, useState, useEffect } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import LayoutPreview from "./Layout/LayoutPreview";
import { ComponentType, LayoutResponsive } from "@/types/layout";
import { Project } from "@/types/project";
import { useParams } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Backdrop, CircularProgress, Snackbar } from "@mui/material";
import html2canvas from 'html2canvas-pro';
import { updateCoverAction } from "@/app/actions/projectActions";

// Định nghĩa loại view
type ViewType = 'desktop' | 'tablet' | 'mobile';

// Mapping giữa ViewType và key trong LayoutResponsive
const viewToLayoutKeyMap: Record<ViewType, keyof LayoutResponsive> = {
    desktop: 'lg',
    tablet: 'sm',
    mobile: 'xs',
};

// Hàm khởi tạo các components, đảm bảo các key luôn là mảng
const initializeComponents = (data: any): LayoutResponsive => {
    const lg = Array.isArray(data.lg) ? data.lg : [];
    const sm = Array.isArray(data.sm) && data.sm.length > 0 ? data.sm : lg;
    const xs = Array.isArray(data.xs) && data.xs.length > 0 ? data.xs : lg;
    return { lg, sm, xs };
};

function EditorPage({ projectData }: { projectData: Project }) {
    const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();

    const { default_page, page_layouts } = projectData;

    const currentPage = page_layouts.find(p => p.documentId === pageId) ?? default_page;

    // Tách riêng useState cho từng layout
    const [lgComponents, setLgComponents] = useState<ComponentType[]>(initializeComponents(currentPage.data || {}).lg);
    const [smComponents, setSmComponents] = useState<ComponentType[]>(initializeComponents(currentPage.data || {}).sm);
    const [xsComponents, setXsComponents] = useState<ComponentType[]>(initializeComponents(currentPage.data || {}).xs);

    const [activeView, setActiveView] = useState<ViewType>('desktop');

    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>('pageList');
    const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);
    const [showMessage, setShowMessage] = useState<{ shown?: boolean; shownBackdrop?: boolean; message?: string }>({ shown: false, shownBackdrop: false, message: '' });

    const layoutRef = useRef<HTMLDivElement>(null);

    // Hàm tạo thumbnail
    const getThumbnail = async () => {
        if (layoutRef.current) {
            const canvas = await html2canvas(layoutRef.current, { useCORS: true });
            const thumbnailCanvas = document.createElement('canvas');
            const thumbnailCtx = thumbnailCanvas.getContext('2d');

            const thumbnailWidth = 500;
            const scaleFactor = thumbnailWidth / canvas.width;
            thumbnailCanvas.width = thumbnailWidth;
            thumbnailCanvas.height = canvas.height * scaleFactor;

            if (thumbnailCtx) {
                thumbnailCtx.drawImage(canvas, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
            }

            const imgData = thumbnailCanvas.toDataURL('image/png', 1.0);
            await updateCoverAction(projectId, { cover: imgData });
        }
    };

    // Hàm thêm một component mới
    const addComponent = (component: { type: string; content: string }) => {
        const newComponent: ComponentType = {
            id: Date.now(),
            type: component.type,
            content: component.content,
            x: 0,
            y: Infinity,
            w: 3,
            h: 2,
            minH: 3,
            minW: 2,
        };
        const setComponents = viewToLayoutKeyMap[activeView] === 'lg'
            ? setLgComponents
            : viewToLayoutKeyMap[activeView] === 'sm'
                ? setSmComponents
                : setXsComponents;

        setComponents(prev => [...prev, newComponent]);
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

    const setComponentsMap: Record<ViewType, React.Dispatch<React.SetStateAction<ComponentType[]>>> = {
        desktop: setLgComponents,
        tablet: setSmComponents,
        mobile: setXsComponents,
    };

    const currentComponents = componentsMap[activeView];
    const setCurrentComponents = setComponentsMap[activeView];

    // Tìm component được chọn
    const selectedComp = selectedComponent !== null
        ? currentComponents.find(comp => comp.id === selectedComponent) || null
        : null;

    const handleToggleTab = (tab: 'pageList' | 'components') => {
        setActiveTab(prev => (prev === tab ? null : tab));
        setSelectedComponent(null);
    };

    // Hàm lưu dữ liệu
    const handleSave = async () => {
        try {
            setShowMessage({ shownBackdrop: true });
            await getThumbnail();
            await saveComponentsAction(pageId, { data: { lg: lgComponents, sm: smComponents, xs: xsComponents } });
            setShowMessage({ shown: true, shownBackdrop: false, message: 'Đã lưu thành công!' });
        } catch (error) {
            console.error("Error saving components:", error);
            setShowMessage({ shown: true, shownBackdrop: false, message: 'Lưu thất bại!' });
        }
    };

    const handleCloseMessage = () => {
        setShowMessage(prev => ({ ...prev, shown: false, shownBackdrop: false }));
    };

    const handleSelectedComponent = (id: number | null) => {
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

            {/* Backdrop khi đang lưu */}
            <Backdrop
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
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
                handlePublish={handleEdit}
                pageName={currentPage.title}
                projectData={projectData}
                isSettingsOpen={isProjectSettingsOpen}
                setIsSettingsOpen={setIsProjectSettingsOpen}
            />

            {/* Nội dung chính */}
            <div className={`flex flex-grow ${!showPreview ? 'overflow-auto' : ''} relative`}>
                {!showPreview && (
                    <>
                        <FixedIconSidebar
                            activeTab={activeTab}
                            onToggleTab={handleToggleTab}
                        />

                        {activeTab === 'pageList' && !selectedComp && (
                            <Collapsed onToggle={() => setActiveTab(null)}>
                                <PageList data={page_layouts || []} pageDefault={default_page} />
                            </Collapsed>
                        )}

                        {activeTab === 'components' && !selectedComp && (
                            <Collapsed onToggle={() => setActiveTab(null)}>
                                <ListComponent addComponent={addComponent} />
                            </Collapsed>
                        )}
                    </>
                )}

                {!showPreview ? (
                    <LayoutEditor
                        components={currentComponents}
                        setComponents={setCurrentComponents}
                        setSelectedComponent={handleSelectedComponent}
                        selectedComponent={selectedComponent}
                        pageData={currentPage}
                        layoutRef={layoutRef}
                        isOpenProjectSetting={isProjectSettingsOpen}
                        isOpenTab={activeTab !== null}
                        activeView={activeView}
                        setActiveView={handleSetActiveView}
                        onSyncClick={handleSyncClick}
                    />
                ) : (
                    <LayoutPreview components={{ lg: lgComponents, sm: smComponents, xs: xsComponents }} pageData={currentPage} />
                )}

            </div>

            {/* Snackbar thông báo */}
            <Snackbar
                open={showMessage.shown}
                autoHideDuration={2500}
                onClose={handleCloseMessage}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseMessage} severity="info" sx={{ width: '100%' }}>
                    {showMessage.message}
                </Alert>
            </Snackbar>
        </div>
    );

};

export default EditorPage;
