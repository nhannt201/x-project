'use client';

import { ComponentType } from '@/types/layout';
import Collapsed from '@/ui/Editor/Collapsed';
import LayoutEditor from '@/ui/Editor/Layout/LayoutEditor';
import LayoutPreview from '@/ui/Editor/Layout/LayoutPreview';
import FixedIconSidebar from '@/ui/Editor/SidebarLeft/FixedIconSidebar';
import ListComponent from '@/ui/Editor/SidebarLeft/ListComponent';
import PageList from '@/ui/Editor/SidebarLeft/PageList';
import ComponentEditor from '@/ui/Editor/SidebarRight/ComponentEditor';
import Header, { DeviceSize } from '@/ui/Editor/Header';

import { useState, useEffect } from 'react';

const Home: React.FC = () => {
    // Khởi tạo trạng thái mà không truy cập localStorage
    const [components, setComponents] = useState<ComponentType[]>([]);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [deviceSize, setDeviceSize] = useState<DeviceSize>('desktop');
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>(null);

    // Trạng thái để theo dõi quá trình khởi tạo từ localStorage
    const [isInitialized, setIsInitialized] = useState(false);

    // Truy xuất components từ localStorage khi component mount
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

    return (
        <div className="flex flex-col h-screen w-full overflow-y-hidden">
            {/* Header */}
            <Header
                showPreview={showPreview}
                handlePreview={handlePreview}
                handleEdit={handleEdit}
                setDeviceSize={setDeviceSize}
                selectedSize={deviceSize}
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
                                <PageList />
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
                    />
                ) : (
                    <LayoutPreview components={components} deviceSize={deviceSize} />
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

export default Home;
