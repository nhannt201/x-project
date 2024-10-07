'use client';

import { ComponentType } from "@/types/layout";
import { useState } from "react";
import Header from "./Header";
import FixedIconSidebar from "./SidebarLeft/FixedIconSidebar";
import Collapsed from "./Collapsed";
import PageList from "./SidebarLeft/PageList";
import ListComponent from "./SidebarLeft/ListComponent";
import LayoutEditor from "./Layout/LayoutEditor";
import LayoutPreview from "./Layout/LayoutPreview";
import ComponentEditor from "./SidebarRight/ComponentEditor";
import { Project } from "@/types/project";
import { useParams } from "next/navigation";
import { Page } from "@/types/page";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Snackbar } from "@mui/material";

function EditorPage({ projectData }: { projectData: Project }) {
    const { pageId } = useParams<{ pageId: string }>();

    const currentPage = projectData.page_layouts.find(p => p.documentId === pageId) || {} as Page


    const [components, setComponents] = useState<ComponentType[]>(currentPage.data || []);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>('pageList');

    const [showMessage, setShowMessage] = useState<{ shown: boolean; message: string }>({ shown: false, message: '' });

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
        setComponents((prevComponents) => [...prevComponents, newComponent]);
    };

    const handlePreview = () => {
        setShowPreview(true);
        setSelectedComponent(null);
    };

    const handleEdit = () => {
        setShowPreview(false);
    };

    const selectedComp = components.find((comp) => comp.id === selectedComponent);

    const handleRemoveComponent = () => {
        if (selectedComponent !== null) {
            setComponents((prevComponents) => prevComponents.filter((comp) => comp.id !== selectedComponent));
            setSelectedComponent(null);
        }
    };

    const handleToggleTab = (tab: 'pageList' | 'components') => {
        setActiveTab((prev) => (prev === tab ? null : tab));
    };

    const handleSave = async () => {
        await saveComponentsAction(pageId, { data: components })
        setShowMessage({ shown: true, message: 'Đã lưu thành công!' })
    }

    const handleCloseMessage = () => { setShowMessage((pre: { shown: boolean, message: string }) => ({ ...pre, shown: false })) }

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
            />

            {/* Nội dung chính */}
            <div className={`flex flex-grow ${!showPreview ? 'overflow-auto' : ''} relative`}>
                {!showPreview && (
                    <>
                        <FixedIconSidebar
                            activeTab={activeTab}
                            onToggleTab={handleToggleTab}
                        />

                        {activeTab === 'pageList' && (
                            <Collapsed
                                title="Page List"
                                onToggle={() => setActiveTab(null)}
                            >
                                <PageList data={projectData.page_layouts || []} />
                            </Collapsed>
                        )}

                        {activeTab === 'components' && (
                            <Collapsed
                                title="Components"
                                onToggle={() => setActiveTab(null)}
                            >
                                <ListComponent addComponent={addComponent} />
                            </Collapsed>
                        )}
                    </>
                )}

                {!showPreview ? (
                    <LayoutEditor
                        components={components}
                        setComponents={setComponents}
                        setSelectedComponent={setSelectedComponent}
                        selectedComponent={selectedComponent}
                        pageData={currentPage}
                    />
                ) : (
                    <LayoutPreview components={components} pageData={currentPage} />
                )}

                {!showPreview && (
                    <ComponentEditor
                        component={selectedComp}
                        editComponent={(newProps) => {
                            setComponents((prevComponents) =>
                                prevComponents.map((comp) =>
                                    comp.id === selectedComponent ? { ...comp, ...newProps } : comp
                                )
                            );
                        }}
                        removeComponent={handleRemoveComponent}
                    />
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
