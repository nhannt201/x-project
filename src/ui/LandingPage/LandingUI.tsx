// src/app/page.tsx

'use client';

import React, { useState, useRef, useEffect, DragEvent } from 'react';
import {
    FaBars,
    FaTimes,
    FaRegSmile,
    FaLightbulb,
    FaMobileAlt,
    FaQuestionCircle,
    FaShieldAlt,
    FaRocket,
    FaUsers,
} from 'react-icons/fa';
import { FaRegHandRock } from "react-icons/fa";

import { Rnd } from 'react-rnd';
import Link from 'next/link';
import Image from 'next/image'
import banhUot from '@/public/images/banh-uot.jpg'
import aboutUs from '@/public/images/about.png'

interface DroppedItem {
    id: number;
    component: 'heading' | 'image' | 'paragraph' | 'button';
    defaultPosition: {
        x: number;
        y: number;
    };
    content?: React.ReactNode;
}

export default function LandingPageUI() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

    // Toggle mobile menu
    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    // State để quản lý các thành phần được thả vào khu vực kéo thả
    const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);

    // Ref để lấy kích thước của Khu Vực Layout
    const layoutRef = useRef<HTMLDivElement | null>(null);

    // Ref cho các thành phần trong thanh công cụ
    const headingRef = useRef<HTMLDivElement | null>(null);
    const imageRef = useRef<HTMLDivElement | null>(null);
    const paragraphRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLDivElement | null>(null);

    // State để quản lý vị trí của icon con chuột
    const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [draggedComponent, setDraggedComponent] = useState<DroppedItem['component'] | null>(null);

    // Xử lý khi thả thành phần vào khu vực kéo thả
    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();

        if (!layoutRef.current) {
            console.error('Layout reference is null.');
            return;
        }

        const component = e.dataTransfer.getData('component') as DroppedItem['component'];

        // Lấy vị trí con trỏ chuột so với khu vực layout
        const layoutRect = layoutRef.current.getBoundingClientRect();
        const x = e.clientX - layoutRect.left;
        const y = e.clientY - layoutRect.top;

        // Tính toán để căn giữa thành phần tại vị trí con trỏ chuột
        let offsetX = 0;
        let offsetY = 0;

        switch (component) {
            case 'heading':
                offsetX = -50;
                offsetY = -10;
                break;
            case 'image':
                offsetX = -100;
                offsetY = -100;
                break;
            case 'paragraph':
                offsetX = -100;
                offsetY = -50;
                break;
            case 'button':
                offsetX = -40;
                offsetY = -15;
                break;
            default:
                break;
        }

        const newItem: DroppedItem = {
            id: Date.now() + Math.random(), // Đảm bảo ID duy nhất
            component,
            defaultPosition: {
                x: x + offsetX,
                y: y + offsetY,
            },
            // Sử dụng nội dung mặc định cho các thành phần do người dùng kéo
        };
        setDroppedItems((prevItems) => [...prevItems, newItem]);
    };

    // Cho phép thả
    const allowDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    // Xử lý khi bắt đầu kéo
    const handleDragStart = (e: DragEvent<HTMLDivElement>, component: DroppedItem['component']) => {
        e.dataTransfer.setData('component', component);
    };

    // useEffect để giả lập auto kéo thả
    useEffect(() => {
        const componentsToDragIn: DroppedItem['component'][] = ['heading', 'image', 'paragraph', 'button'];

        // Định nghĩa vị trí cho từng thành phần để tránh chồng lấn
        const positions = [
            { xOffset: 110, yOffset: 30 },   // Vị trí cho 'heading'
            { xOffset: 160, yOffset: 110 },  // Vị trí cho 'image'
            { xOffset: 10, yOffset: 330 },  // Vị trí cho 'paragraph'
            { xOffset: 60, yOffset: 390 },  // Vị trí cho 'button'
        ];

        componentsToDragIn.forEach((component, index) => {
            setTimeout(() => {
                if (!layoutRef.current) return;

                let componentRef: React.RefObject<HTMLDivElement> | null = null;
                switch (component) {
                    case 'heading':
                        componentRef = headingRef;
                        break;
                    case 'image':
                        componentRef = imageRef;
                        break;
                    case 'paragraph':
                        componentRef = paragraphRef;
                        break;
                    case 'button':
                        componentRef = buttonRef;
                        break;
                    default:
                        break;
                }

                if (!componentRef || !componentRef.current || !layoutRef.current) return;

                const componentRect = componentRef.current.getBoundingClientRect();
                const layoutRect = layoutRef.current.getBoundingClientRect();

                const startX = componentRect.left + componentRect.width / 2;
                const startY = componentRect.top + componentRect.height / 2;

                const endX = layoutRect.left + positions[index].xOffset;
                const endY = layoutRect.top + positions[index].yOffset;

                setIsDragging(true);
                setMousePosition({ x: startX, y: startY });
                setDraggedComponent(component);

                // Animate the mouse cursor moving from start to end
                const duration = 1000; // Thời gian hoạt ảnh (ms)
                const frameRate = 60; // Số khung hình mỗi giây
                const totalFrames = (duration / 1000) * frameRate;
                let frame = 0;

                const animate = () => {
                    frame++;
                    const progress = frame / totalFrames;
                    const currentX = startX + (endX - startX) * progress;
                    const currentY = startY + (endY - startY) * progress;
                    setMousePosition({ x: currentX, y: currentY });
                    if (frame < totalFrames) {
                        requestAnimationFrame(animate);
                    } else {
                        // Hoạt ảnh hoàn tất
                        // Thêm thành phần vào droppedItems
                        let offsetX = 0;
                        let offsetY = 0;

                        let content: React.ReactNode = null;

                        switch (component) {
                            case 'heading':
                                offsetX = -100;
                                offsetY = -20;
                                content = (
                                    <h2 className="text-2xl font-bold text-black">
                                        Bánh ướt Việt Nam
                                    </h2>
                                );
                                break;
                            case 'image':
                                offsetX = -150;
                                offsetY = -50;
                                content = (
                                    <Image src={banhUot} width="300" height="200" alt="Bánh ướt" className='pointer-events-none' />
                                );
                                break;
                            case 'paragraph':
                                offsetX = 0;
                                offsetY = -50;
                                content = (
                                    <p className="text-gray-700">
                                        Bánh ướt là món ăn truyền thống của Việt Nam, thường được dùng vào bữa sáng. Món ăn này được làm từ bột gạo, ăn kèm với chả, thịt nướng và nước mắm pha chua ngọt.
                                    </p>
                                );
                                break;
                            case 'button':
                                offsetX = -50;
                                offsetY = -15;
                                content = (
                                    <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm pointer-events-none">
                                        Tìm hiểu thêm
                                    </button>
                                );
                                break;
                            default:
                                break;
                        }

                        const newItem: DroppedItem = {
                            id: Date.now() + Math.random(), // Đảm bảo ID duy nhất
                            component,
                            defaultPosition: {
                                x: positions[index].xOffset + offsetX,
                                y: positions[index].yOffset + offsetY,
                            },
                            content, // Sử dụng nội dung cụ thể cho các thành phần tự động kéo
                        };
                        setDroppedItems((prevItems) => {
                            // Tránh thêm các thành phần trùng lặp
                            const isAlreadyAdded = prevItems.some(
                                (item) => item.component === component && item.content
                            );
                            if (!isAlreadyAdded) {
                                return [...prevItems, newItem];
                            } else {
                                return prevItems;
                            }
                        });
                        setIsDragging(false);
                        setMousePosition(null);
                        setDraggedComponent(null);
                    }
                };
                animate();
            }, index * 1500); // Thực hiện mỗi thành phần sau 1.5 giây
        });
    }, []);


    return (
        <div className="font-sans antialiased text-black bg-gray-50 scroll-smooth">
            {/* Navigation Bar */}
            <nav className="fixed w-full bg-gray-900 shadow z-50">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="text-2xl font-bold text-white">UYU</div>
                    <div className="hidden md:flex space-x-6">
                        <a href="#intro" className="text-white hover:text-blue-500 transition">
                            Giới thiệu
                        </a>
                        <a href="#features" className="text-white hover:text-blue-500 transition">
                            Tính Năng
                        </a>
                        <a href="#about" className="text-white hover:text-blue-500 transition">
                            Về UYU
                        </a>
                        <a href="#faq" className="text-white hover:text-blue-500 transition">
                            FAQ
                        </a>
                        <a href="#partners" className="text-white hover:text-blue-500 transition">
                            Đối tác
                        </a>
                    </div>
                    <div className="hidden md:flex space-x-4">
                        <Link href="/sign-in" prefetch>
                            <button className="px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                                Đăng nhập
                            </button>
                        </Link>
                        <Link href="/sign-up" prefetch>
                            <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                                Đăng ký miễn phí
                            </button>
                        </Link>
                    </div>
                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button onClick={toggleMobileMenu} className="text-white focus:outline-none">
                            {mobileMenuOpen ? <FaTimes className="h-6 w-6" /> : <FaBars className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-gray-900 shadow">
                        <a href="#intro" className="block px-4 py-2 text-white hover:bg-gray-700">
                            Giới thiệu
                        </a>
                        <a href="#features" className="block px-4 py-2 text-white hover:bg-gray-700">
                            Tính Năng
                        </a>
                        <a href="#about" className="block px-4 py-2 text-white hover:bg-gray-700">
                            Về UYU
                        </a>
                        <a href="#faq" className="block px-4 py-2 text-white hover:bg-gray-700">
                            FAQ
                        </a>
                        <a href="#partners" className="block px-4 py-2 text-white hover:bg-gray-700">
                            Đối tác
                        </a>
                        <div className="px-4 py-2 border-t border-gray-700">
                            <Link href="/sign-in">
                                <button className="w-full mb-2 px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                                    Đăng nhập
                                </button>
                            </Link>
                            <Link href="/sign-up">
                                <button className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                                    Đăng ký miễn phí
                                </button>
                            </Link>
                        </div>
                    </div>
                )}
            </nav>

            {/* Intro Section */}
            <section
                id="intro"
                className="bg-white scroll-mt-20 min-h-screen flex items-center justify-center pt-20"
            >
                <div className="container mx-auto px-8 flex flex-col md:flex-row items-center">
                    {/* Left Content */}
                    <div className="w-full md:w-1/2 md:pr-12 text-center md:text-left mb-8 md:mb-0">
                        <h1 className="text-4xl font-bold mb-4 text-black">Thiết kế web dễ dàng với UYU</h1>
                        <p className="text-lg mb-6 text-gray-700">
                            UYU giúp bạn tạo ra những trang web đẹp mắt và chuyên nghiệp một cách dễ dàng với giao diện
                            thân thiện và tính năng đa dạng.
                        </p>
                        <Link href="/sign-up">
                            <button className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition text-sm">
                                Đăng ký miễn phí
                            </button>
                        </Link>
                    </div>
                    {/* Drag and Drop Area - Hidden on Mobile */}
                    <div className="w-full md:w-1/2 hidden md:block">
                        <div className="flex">
                            {/* Toolbar */}
                            <div className="w-1/4 bg-gray-800 p-4 rounded-l-lg">
                                <h3 className="text-lg font-semibold mb-4 text-white">Thành Phần</h3>
                                <div className="space-y-4">
                                    <div
                                        ref={headingRef}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'heading')}
                                        className="bg-blue-500 text-white p-2 rounded cursor-pointer text-center"
                                    >
                                        Tiêu Đề
                                    </div>
                                    <div
                                        ref={imageRef}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'image')}
                                        className="bg-blue-500 text-white p-2 rounded cursor-pointer text-center"
                                    >
                                        Hình Ảnh
                                    </div>
                                    <div
                                        ref={paragraphRef}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'paragraph')}
                                        className="bg-blue-500 text-white p-2 rounded cursor-pointer text-center"
                                    >
                                        Nội Dung
                                    </div>
                                    <div
                                        ref={buttonRef}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'button')}
                                        className="bg-blue-500 text-white p-2 rounded cursor-pointer text-center"
                                    >
                                        Nút Bấm
                                    </div>
                                </div>
                            </div>
                            {/* Layout Area */}
                            <div
                                id="layout"
                                ref={layoutRef}
                                className="w-3/4 bg-white border border-dashed border-gray-400 p-4 rounded-r-lg min-h-[500px] overflow-hidden relative"
                                onDrop={handleDrop}
                                onDragOver={allowDrop}
                            >
                                {droppedItems.length === 0 && (
                                    <p className="text-gray-500 text-base">Kéo thả thành phần vào đây</p>
                                )}
                                {droppedItems.map((item) => (
                                    <Rnd
                                        key={item.id}
                                        position={{
                                            x: item.defaultPosition.x,
                                            y: item.defaultPosition.y,
                                        }}
                                        bounds="parent"
                                        onDragStop={(e, data) => {
                                            const updatedItems = droppedItems.map((currentItem) => {
                                                if (currentItem.id === item.id) {
                                                    return {
                                                        ...currentItem,
                                                        defaultPosition: { x: data.x, y: data.y },
                                                    };
                                                }
                                                return currentItem;
                                            });
                                            setDroppedItems(updatedItems);
                                        }}
                                    >
                                        <div className="cursor-grab">
                                            {item.content ? (
                                                item.content
                                            ) : (
                                                <>
                                                    {item.component === 'heading' && (
                                                        <h2 className="text-xl font-bold text-black">Tiêu đề mới</h2>
                                                    )}
                                                    {item.component === 'image' && (
                                                        <Image src={banhUot} width="300" height="200" alt="Bánh ướt" />
                                                    )}
                                                    {item.component === 'paragraph' && (
                                                        <p className="text-gray-700 max-w-sm">Nội dung mới</p>
                                                    )}
                                                    {item.component === 'button' && (
                                                        <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm">
                                                            Nút mới
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </Rnd>
                                ))}


                                {/* Mouse Cursor Icon and Component Being Dragged */}
                                {isDragging && mousePosition && (
                                    <>
                                        <div
                                            className="fixed z-50 pointer-events-none"
                                            style={{
                                                left: mousePosition.x,
                                                top: mousePosition.y,
                                                transform: 'translate(-50%, -50%)',
                                                zIndex: 100
                                            }}
                                        >
                                            {/* Mouse Cursor Icon */}
                                            <FaRegHandRock size={24} />
                                        </div>
                                        {draggedComponent && (
                                            <div
                                                className="fixed z-50 pointer-events-none"
                                                style={{
                                                    left: mousePosition.x,
                                                    top: mousePosition.y + 30,
                                                    transform: 'translate(-50%, -50%)',
                                                }}
                                            >
                                                {draggedComponent === 'heading' && (
                                                    <h2 className="text-xl font-bold text-black">Tiêu đề</h2>
                                                )}
                                                {draggedComponent === 'image' && (
                                                    <div className="w-32 h-20 bg-gray-200 rounded flex items-center justify-center">
                                                        <span className="text-gray-500">Hình ảnh</span>
                                                    </div>
                                                )}
                                                {draggedComponent === 'paragraph' && (
                                                    <p className="text-gray-700">Nội dung</p>
                                                )}
                                                {draggedComponent === 'button' && (
                                                    <button className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">
                                                        Nút Bấm
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-16 bg-gray-100 scroll-mt-20">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold mb-12 text-center text-black">Tính Năng</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaRegSmile size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Kéo Thả Trực Quan</h3>
                                <p className="text-gray-600">
                                    Dễ dàng tạo layout bằng cách kéo thả các thành phần.
                                </p>
                            </div>
                        </div>
                        {/* Feature 2 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaLightbulb size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Thư Viện Mẫu Đa Dạng</h3>
                                <p className="text-gray-600">
                                    Hàng trăm mẫu thiết kế chuyên nghiệp sẵn sàng sử dụng.
                                </p>
                            </div>
                        </div>
                        {/* Feature 3 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaMobileAlt size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Tối Ưu SEO</h3>
                                <p className="text-gray-600">
                                    Các trang web được tạo ra đều tối ưu hóa cho công cụ tìm kiếm.
                                </p>
                            </div>
                        </div>
                        {/* Feature 4 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaShieldAlt size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Bảo Mật Cao</h3>
                                <p className="text-gray-600">
                                    Bảo vệ dữ liệu và thông tin người dùng với các tiêu chuẩn bảo mật tiên tiến.
                                </p>
                            </div>
                        </div>
                        {/* Feature 5 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaRocket size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Hiệu Năng Cao</h3>
                                <p className="text-gray-600">
                                    Tối ưu hóa tốc độ tải trang để mang lại trải nghiệm người dùng mượt mà.
                                </p>
                            </div>
                        </div>
                        {/* Feature 6 */}
                        <div className="p-4">
                            <div className="bg-white p-6 rounded-lg text-center hover:shadow-lg transition transform hover:-translate-y-1">
                                <div className="flex justify-center mb-4 text-blue-500">
                                    <FaUsers size={48} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2 text-gray-800">Hỗ Trợ Khách Hàng</h3>
                                <p className="text-gray-600">
                                    Đội ngũ hỗ trợ tận tâm luôn sẵn sàng giải đáp mọi thắc mắc của bạn.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="py-16 bg-white scroll-mt-20">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold mb-8 text-center text-black">Về UYU</h2>
                    <div className="flex flex-col md:flex-row items-center">
                        <div className="md:w-1/2 md:pr-8">
                            <Image src={aboutUs} width="600" height="500" alt="Sứ mệnh UYU" className="w-full md:max-w-xl rounded-lg shadow-lg mb-6 md:mb-0 object-cover" />

                        </div>
                        <div className="md:w-1/2">
                            <p className="mb-6 text-gray-700 text-lg">
                                UYU được thành lập với sứ mệnh mang đến giải pháp thiết kế web đơn giản và hiệu quả cho
                                mọi người. Chúng tôi tin rằng bất kỳ ai cũng có thể tạo ra trang web của riêng mình mà
                                không cần kiến thức lập trình.
                            </p>
                            <p className="mb-6 text-gray-700 text-lg">
                                Với giao diện kéo thả trực quan, thư viện mẫu phong phú và công nghệ tiên tiến, UYU giúp
                                bạn biến ý tưởng thành hiện thực một cách nhanh chóng.
                            </p>
                            <p className="text-gray-700 text-lg">
                                Hãy cùng UYU khám phá và sáng tạo, xây dựng nên những trang web độc đáo và chuyên nghiệp.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="py-16 bg-gray-100 scroll-mt-20">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold mb-12 text-center text-black">Câu Hỏi Thường Gặp</h2>
                    <ul className="space-y-6">
                        {/* Question 1 */}
                        <li className="border-b border-gray-300 pb-4">
                            <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                                <FaQuestionCircle className="mr-2 text-blue-500" /> UYU có miễn phí không?
                            </h3>
                            <p className="mt-2 text-gray-600">
                                Vâng, UYU cung cấp gói miễn phí với đầy đủ các tính năng cơ bản để bạn có thể bắt đầu tạo
                                trang web của mình mà không mất phí.
                            </p>
                        </li>
                        {/* Question 2 */}
                        <li className="border-b border-gray-300 pb-4">
                            <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi có thể tạo blog với UYU không?
                            </h3>
                            <p className="mt-2 text-gray-600">
                                Chắc chắn rồi! UYU hỗ trợ việc tạo và quản lý blog một cách dễ dàng với các mẫu thiết kế
                                chuyên nghiệp và công cụ quản lý nội dung mạnh mẽ.
                            </p>
                        </li>
                        {/* Question 3 */}
                        <li className="border-b border-gray-300 pb-4">
                            <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi có thể trình bày online với UYU
                                không?
                            </h3>
                            <p className="mt-2 text-gray-600">
                                Vâng, bạn có thể tạo các trang trình bày chuyên nghiệp và chia sẻ chúng trực tuyến một
                                cách dễ dàng thông qua UYU.
                            </p>
                        </li>
                        {/* Question 4 */}
                        <li className="border-b border-gray-300 pb-4">
                            <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi cần kỹ năng lập trình để sử dụng
                                UYU không?
                            </h3>
                            <p className="mt-2 text-gray-600">
                                Không, UYU được thiết kế để mọi người đều có thể sử dụng mà không cần kiến thức lập trình.
                                Giao diện kéo thả trực quan giúp bạn dễ dàng tạo và tùy chỉnh trang web theo ý muốn.
                            </p>
                        </li>
                    </ul>
                </div>
            </section>

            {/* Partners Section */}
            <section id="partners" className="py-16 bg-white scroll-mt-20">
                <div className="container mx-auto px-6">
                    <h2 className="text-4xl font-bold text-center mb-12 text-black">Đối tác của chúng tôi</h2>
                    <div className="flex flex-wrap justify-center">
                        {/* Partner Logos */}
                        {[...Array(12)].map((_, index) => (
                            <div key={index} className="w-1/2 md:w-1/4 p-4">
                                <img
                                    src={`https://picsum.photos/200/100?random=${index}`}
                                    alt={`Partner ${index + 1}`}
                                    className="mx-auto grayscale hover:grayscale-0 transition"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 shadow py-6">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-gray-400">&copy; 2024 UYU. Bảo lưu mọi quyền.</p>
                    <div className="mt-2">
                        <Link href="/terms" className="mx-2 text-gray-400 hover:text-white hover:underline">Điều khoản Dịch vụ</Link>
                        <span className="text-gray-400">|</span>
                        <Link href="/privacy" className="mx-2 text-gray-400 hover:text-white hover:underline">Chính sách Bảo mật</Link>
                    </div>
                </div>
            </footer>

        </div>
    );
}
