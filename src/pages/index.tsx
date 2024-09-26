// src/pages/index.tsx
import { useState, useEffect } from 'react';
import ListComponent from '@/components/Editor/SidebarLeft/ListComponent';
import LayoutEditor from '@/components/Editor/Layout/LayoutEditor';
import LayoutPreview from '@/components/Editor/Layout/LayoutPreview';
import { ComponentType } from '@/types/layout';
import ComponentEditor from '@/components/Editor/SidebarRight/ComponentEditor';
import PageList from '@/components/Editor/SidebarLeft/PageList';
import Collapsed from '@/components/Collapsed'; // Import component Collapsed
import { FiHome, FiInfo, FiPhone, FiSettings, FiLayers } from 'react-icons/fi';
import FixedIconSidebar from '@/components/Editor/SidebarLeft/FixedIconSidebar';

const Home: React.FC = () => {
    const [components, setComponents] = useState<ComponentType[]>([]);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedComponent, setSelectedComponent] = useState<number | null>(null);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // Trạng thái thu nhỏ sidebar
    const [isToolbarCollapsed, setIsToolbarCollapsed] = useState(false); // Trạng thái thu nhỏ toolbar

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

    const leftMenuItems = [
        { label: 'Trang Chủ', icon: FiHome, href: '#' },
        { label: 'Giới Thiệu', icon: FiInfo, href: '#' },
        { label: 'Liên Hệ', icon: FiPhone, href: '#' },
    ];

    const secondaryMenuItems = [
        { label: 'Cài đặt', icon: FiSettings, href: '#' },
        { label: 'Thành phần', icon: FiLayers, href: '#' },
        // Thêm các mục menu bên phải nếu cần
    ];

    const [isPageListCollapsed, setIsPageListCollapsed] = useState(true);
    const [isListComponentCollapsed, setIsListComponentCollapsed] = useState(true);


    return (
        <div className="flex flex-col h-screen">
            {/* Header */}
            <header className="flex justify-between items-center bg-gray-900 text-white p-4">
                <h1 className="text-xl font-bold">X Builder</h1>
                {!showPreview ? (
                    <button
                        onClick={handlePreview}
                        className="p-2 bg-gray-600 text-white rounded hover:bg-gray-500 focus:outline-none transition duration-300"
                    >
                        Preview
                    </button>
                ) : (
                    <button
                        onClick={handleEdit}
                        className="p-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 focus:outline-none transition duration-300"
                    >
                        Edit
                    </button>
                )}

            </header>

            {/* Nội dung chính */}
            <div className="flex flex-grow overflow-hidden relative">

                {!showPreview && (
                    <>

                        <FixedIconSidebar
                            onTogglePageList={() => setIsPageListCollapsed(!isPageListCollapsed)}
                            onToggleListComponent={() => setIsListComponentCollapsed(!isListComponentCollapsed)}
                            isPageListCollapsed={isPageListCollapsed}
                            isListComponentCollapsed={isListComponentCollapsed}
                        />

                        <Collapsed
                            isCollapsed={isPageListCollapsed}
                            onToggle={() => setIsPageListCollapsed(!isPageListCollapsed)}
                            title='Page List'
                        >

                            <PageList isCollapsed={isPageListCollapsed} />

                        </Collapsed>
                        <Collapsed
                            isCollapsed={isListComponentCollapsed}
                            onToggle={() => setIsListComponentCollapsed(!isListComponentCollapsed)}
                            title='Components'
                        >
                            <ListComponent addComponent={addComponent} />
                        </Collapsed></>
                )}

                {!showPreview ? (
                    <LayoutEditor
                        components={components}
                        setComponents={setComponents}
                        setSelectedComponent={setSelectedComponent}
                        selectedComponent={selectedComponent}
                    />
                ) : (
                    <LayoutPreview components={components} />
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
