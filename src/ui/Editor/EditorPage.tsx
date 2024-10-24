'use client';

import { ComponentType } from "@/types/layout";
import { useRef, useState } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import LayoutPreview from "./Layout/LayoutPreview";
import { Project } from "@/types/project";
import { useParams } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Snackbar } from "@mui/material";
import html2canvas from 'html2canvas-pro';
import { updateCoverAction } from "@/app/actions/projectActions";

function EditorPage({ projectData }: { projectData: Project }) {
    const { pageId, projectId } = useParams<{ pageId: string; projectId: string }>();

    const { default_page, page_layouts } = projectData

    const currentPage = page_layouts.find(p => p.documentId === pageId) ?? default_page


    const [desktopComponent, setDesktopComponent] = useState(currentPage.data.lg)
    const [tabletComponent, setTabletComponent] = useState(currentPage.data.sm.length > 0 ? currentPage.data.sm : currentPage.data.lg)
    const [mobileComponent, setMobileComponent] = useState(currentPage.data.xs.length > 0 ? currentPage.data.xs : currentPage.data.lg)


    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>('pageList');
    const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);
    const [activeView, setActiveView] = useState<'desktop' | 'mobile' | 'tablet'>('desktop');

    const [showMessage, setShowMessage] = useState<{ shown: boolean; message: string }>({ shown: false, message: '' });

    const layoutRef = useRef<HTMLDivElement>(null);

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
            await updateCoverAction(projectId, { cover: imgData })

        }
    };

    // Hàm thêm component mới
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
        if (activeView === 'desktop') {
            setDesktopComponent((prevComponents) => [...prevComponents, newComponent]);
        } else if (activeView === 'tablet') {
            setTabletComponent((prevComponents) => [...prevComponents, newComponent]);
        } else {
            setMobileComponent((prevComponents) => [...prevComponents, newComponent]);
        }
    };

    const handlePreview = () => {
        setShowPreview(true);
        setSelectedComponent(null);
    };

    const handleEdit = () => {
        setShowPreview(false);
    };

    const selectedComp = activeView === "desktop" ?
        desktopComponent.find((comp) => comp.id === selectedComponent) :
        activeView === "tablet" ?
            tabletComponent.find((comp) => comp.id === selectedComponent)
            : mobileComponent.find((comp) => comp.id === selectedComponent);

    const handleToggleTab = (tab: 'pageList' | 'components') => {
        setActiveTab((prev) => (prev === tab ? null : tab));
        setSelectedComponent(null)
    };

    const handleSave = async () => {
        await getThumbnail()
        await saveComponentsAction(pageId, { data: { lg: desktopComponent, sm: mobileComponent, xs: mobileComponent } })
        setShowMessage({ shown: true, message: 'Đã lưu thành công!' })
    }

    const handleCloseMessage = () => { setShowMessage((pre: { shown: boolean, message: string }) => ({ ...pre, shown: false })) }


    const handleSelectedComponent = (id: number | null) => {
        setActiveTab(null)
        setSelectedComponent(id)
    }

    const handleSyncClick = () => {
        setMobileComponent(desktopComponent)
    }
    return (
        <div className="flex flex-col h-screen w-full">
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
                            <Collapsed
                                onToggle={() => setActiveTab(null)}
                            >
                                <PageList data={page_layouts || []} pageDefault={default_page} />
                            </Collapsed>
                        )}

                        {activeTab === 'components' && !selectedComp && (
                            <Collapsed
                                onToggle={() => setActiveTab(null)}
                            >
                                <ListComponent addComponent={addComponent} />
                            </Collapsed>
                        )}
                    </>
                )}

                {!showPreview ? (
                    <LayoutEditor
                        components={activeView === 'desktop' ? desktopComponent : activeView === 'tablet' ? tabletComponent : mobileComponent}
                        setComponents={activeView === 'desktop' ? setDesktopComponent : activeView === 'tablet' ? setTabletComponent : setMobileComponent}
                        setSelectedComponent={handleSelectedComponent}
                        selectedComponent={selectedComponent}
                        pageData={currentPage}
                        layoutRef={layoutRef}
                        isOpenProjectSetting={isProjectSettingsOpen}
                        isOpenTab={activeTab !== null}
                        activeView={activeView}
                        setActiveView={setActiveView}
                        onSyncClick={handleSyncClick}
                    />
                ) : (
                    <LayoutPreview components={{ lg: desktopComponent, sm: tabletComponent, xs: mobileComponent }} pageData={currentPage} />
                )}

            </div>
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
