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
import ComponentEditor from "./SidebarLeft/ComponentEditor";
import { Project } from "@/types/project";
import { useParams } from "next/navigation";
import { saveComponentsAction } from "@/app/actions/pageActions";
import { Alert, Snackbar } from "@mui/material";

function EditorPage({ projectData }: { projectData: Project }) {
    const { pageId } = useParams<{ pageId: string }>();

    const { default_page, page_layouts } = projectData

    const currentPage = page_layouts.find(p => p.documentId === pageId) ?? default_page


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
        setSelectedComponent(null)
    };

    const handleSave = async () => {
        await saveComponentsAction(pageId, { data: components })
        setShowMessage({ shown: true, message: 'Đã lưu thành công!' })
    }

    const handleCloseMessage = () => { setShowMessage((pre: { shown: boolean, message: string }) => ({ ...pre, shown: false })) }


    const handleSelectedComponent = (id: number | null) => {
        setActiveTab(null)
        setSelectedComponent(id)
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

                        {!showPreview && selectedComponent && (
                            <Collapsed
                                onToggle={() => setSelectedComponent(null)}
                            >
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
                            </Collapsed>
                        )}
                    </>
                )}

                {!showPreview ? (
                    <LayoutEditor
                        components={components}
                        setComponents={setComponents}
                        setSelectedComponent={handleSelectedComponent}
                        selectedComponent={selectedComponent}
                        pageData={currentPage}
                    />
                ) : (
                    <LayoutPreview components={components} pageData={currentPage} />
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
