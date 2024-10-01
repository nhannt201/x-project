// src/pages/index.tsx
import { useState, useEffect } from 'react';
import ListComponent from '@/components/Editor/SidebarLeft/ListComponent';
import LayoutEditor from '@/components/Editor/Layout/LayoutEditor';
import LayoutPreview from '@/components/Editor/Layout/LayoutPreview';
import { ComponentType } from '@/types/layout';
import ComponentEditor from '@/components/Editor/SidebarRight/ComponentEditor';
import PageList from '@/components/Editor/SidebarLeft/PageList';
import Collapsed from '@/components/Collapsed'; // Import component Collapsed
import FixedIconSidebar from '@/components/Editor/SidebarLeft/FixedIconSidebar';
import Header, { DeviceSize } from '@/components/Header';

const Home: React.FC = () => {
    const [components, setComponents] = useState<ComponentType[]>([]);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [deviceSize, setDeviceSize] = useState<DeviceSize>('desktop');

    // Lưu trạng thái vào localStorage
    useEffect(() => {
        const savedComponents = localStorage.getItem('components');
        if (savedComponents) {
            setComponents(JSON.parse(savedComponents));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('components', JSON.stringify(components));
    }, [components]);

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
        setComponents([...components, newComponent]);
    };

    const handlePreview = () => {
        setShowPreview(true);
        setSelectedComponent(null);
    };

    const handleEdit = () => {
        setShowPreview(false);
    };

    // Tìm component được chọn
    const selectedComp = components.find((comp) => comp.id === selectedComponent);

    // Hàm xóa component
    const handleRemoveComponent = () => {
        if (selectedComponent !== null) {
            setComponents(components.filter((comp) => comp.id !== selectedComponent));
            setSelectedComponent(null);
        }
    };
    const [activeTab, setActiveTab] = useState<'pageList' | 'components' | null>(null);

    const handleToggleTab = (tab: 'pageList' | 'components') => {
        setActiveTab(prev => (prev === tab ? null : tab));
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


                        {activeTab === 'pageList' && <Collapsed
                            title="Page List"
                            onToggle={() => setActiveTab(null)}
                        >
                            <PageList />
                        </Collapsed>}


                        {activeTab === 'components' && <Collapsed
                            title="Components"
                            onToggle={() => setActiveTab(null)}
                        >
                            <ListComponent addComponent={addComponent} />
                        </Collapsed>}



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
                            setComponents(
                                components.map((comp) =>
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
