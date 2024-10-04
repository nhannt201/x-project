'use client';

import { ComponentType } from "@/types/layout";
import { useEffect, useState } from "react";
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



function EditorPage({ projectData }: { projectData: Project }) {
    const { pageId } = useParams();
    const [components, setComponents] = useState<ComponentType[]>([]);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>(null);

    // Trạng thái để theo dõi quá trình khởi tạo từ localStorage
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedComponents = localStorage.getItem('components');
            if (savedComponents) {
                try {
                    const parsedComponents: ComponentType[] = JSON.parse(savedComponents);
                    setComponents(parsedComponents);
                } catch (error) {
                    console.error('Failed to parse components from localStorage:', error);
                }
            }
            setIsInitialized(true); // Đánh dấu đã khởi tạo xong
        }
    }, []);

    // Lưu components vào localStorage khi chúng thay đổi và đã được khởi tạo
    useEffect(() => {
        if (isInitialized) {
            try {
                localStorage.setItem('components', JSON.stringify(components));
            } catch (error) {
                console.error('Failed to save components to localStorage:', error);
            }
        }
    }, [components, isInitialized]);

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

    // Hàm xử lý chuyển sang chế độ xem trước
    const handlePreview = () => {
        setShowPreview(true);
        setSelectedComponent(null);
    };

    // Hàm xử lý chuyển sang chế độ chỉnh sửa
    const handleEdit = () => {
        setShowPreview(false);
    };

    // Tìm component được chọn
    const selectedComp = components.find((comp) => comp.id === selectedComponent);

    // Hàm xóa component
    const handleRemoveComponent = () => {
        if (selectedComponent !== null) {
            setComponents((prevComponents) => prevComponents.filter((comp) => comp.id !== selectedComponent));
            setSelectedComponent(null);
        }
    };

    // Hàm chuyển đổi tab hoạt động
    const handleToggleTab = (tab: 'pageList' | 'components') => {
        setActiveTab((prev) => (prev === tab ? null : tab));
    };

    const currentPage = projectData.page_layouts.find(p => p.documentId === pageId)

    return (
        <div className="flex flex-col h-screen w-full">
            {/* Header */}
            <Header
                showPreview={showPreview}
                handlePreview={handlePreview}
                handleEdit={handleEdit}
                handleSave={handleEdit}
                handlePublish={handleEdit}
                projectName={projectData.name}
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
                    <LayoutPreview components={components} />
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
        </div>
    );
};

export default EditorPage;
