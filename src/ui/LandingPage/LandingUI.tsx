"use client";

import React, { useState, useRef, useEffect, DragEvent } from "react";
import {
  FaBars,
  FaTimes,
  FaRegSmile,
  FaMobileAlt,
  FaQuestionCircle,
  FaShieldAlt,
  FaCubes,
  FaLink,
  FaSearch,
} from "react-icons/fa";

import { CursorArrowRaysIcon } from "@heroicons/react/24/outline";

import { Rnd } from "react-rnd";
import Link from "next/link";
import Image from "next/image";
import styles from "./animation.module.css";

interface DroppedItem {
  id: number;
  component: "heading" | "image" | "paragraph" | "button";
  defaultPosition: {
    x: number;
    y: number;
  };
  content?: React.ReactNode;
}

// Hàm easing để làm mượt animation
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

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

  // State để quản lý vị trí của icon chuột
  const [mousePosition, setMousePosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedComponent, setDraggedComponent] = useState<
    DroppedItem["component"] | null
  >(null);

  // State để quản lý thành phần đang được kéo
  const [draggingItem, setDraggingItem] = useState<
    DroppedItem["component"] | null
  >(null);

  // State để quản lý trạng thái hover trên layout
  const [isLayoutHovered, setIsLayoutHovered] = useState(false);

  // Xử lý khi thả thành phần vào khu vực kéo thả
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingItem(null); // Kết thúc kéo

    if (!layoutRef.current) {
      console.error("Layout reference is null.");
      return;
    }

    const component = e.dataTransfer.getData(
      "component",
    ) as DroppedItem["component"];

    // Lấy vị trí con trỏ chuột so với khu vực layout
    const layoutRect = layoutRef.current.getBoundingClientRect();
    const x = e.clientX - layoutRect.left;
    const y = e.clientY - layoutRect.top;

    // Tính toán để căn giữa thành phần tại vị trí con trỏ chuột
    let offsetX = 0;
    let offsetY = 0;

    switch (component) {
      case "heading":
        offsetX = -50;
        offsetY = -10;
        break;
      case "image":
        offsetX = -100;
        offsetY = -100;
        break;
      case "paragraph":
        offsetX = -100;
        offsetY = -50;
        break;
      case "button":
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

  // Cho phép thả và làm nổi bật layout khi kéo vào
  const allowDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsLayoutHovered(true);
  };

  // Xử lý khi kéo ra khỏi layout
  const handleDragLeave = () => {
    setIsLayoutHovered(false);
  };

  // Xử lý khi bắt đầu kéo
  const handleDragStart = (
    e: DragEvent<HTMLDivElement>,
    component: DroppedItem["component"],
  ) => {
    e.dataTransfer.setData("component", component);
    setDraggingItem(component); // Đặt thành phần đang kéo
  };

  // Xử lý khi kết thúc kéo
  const handleDragEnd = () => {
    setDraggingItem(null);
  };

  const dishes = [
    {
      name: "Bánh ướt",
      image: "/images/banh-uot.jpg",
      description:
        "Bánh ướt là một món ăn truyền thống của Việt Nam, thường được thưởng thức vào bữa sáng. Được làm từ bột gạo mịn, bánh ướt thường được ăn kèm với chả, thịt nướng và nước mắm chua ngọt, tạo nên hương vị độc đáo và hấp dẫn.",
    },
    {
      name: "Lẩu Mắm Đồng Tháp",
      image: "/images/lau-mam.jpg",
      description:
        "Lẩu mắm là đặc sản nổi tiếng của Đồng Tháp, với hương vị đậm đà từ mắm cá linh và các loại rau thơm tươi ngon. Món ăn này thường được dùng kèm với tôm, cá, và các loại rau như cần tây, bắp chuối.",
    },
    {
      name: "Bánh xèo",
      image: "/images/banh-xeo.jpg",
      description:
        "Bánh xèo là một món ăn truyền thống của miền Nam Việt Nam, được làm từ bột gạo, nước cốt dừa và nghệ, tạo nên màu vàng hấp dẫn. Bánh xèo thường được cuốn với rau sống và chấm với nước mắm chua ngọt.",
    },
    {
      name: "Phở",
      image: "/images/pho.png",
      description:
        "Phở là món ăn nổi tiếng của Việt Nam với nước dùng trong và đậm đà, bánh phở mềm mại, thịt bò hoặc gà, cùng các loại rau thơm như hành và ngò gai.",
    },
    {
      name: "Nem Lai Vung",
      image: "/images/nem-lai-vung.jpg",
      description:
        "Nem Lai Vung là một món ăn đặc sản của Đồng Tháp, nổi bật với vị giòn rụm từ lớp bánh tráng mỏng được cuốn cùng nhân thịt heo tươi, mộc nhĩ, và các loại rau thơm. Món nem được chiên vàng đều, ăn kèm với nước chấm chua ngọt rất hấp dẫn.",
    },
  ];

  // useEffect để giả lập auto kéo thả
  useEffect(() => {
    const componentsToDragIn: DroppedItem["component"][] = [
      "heading",
      "paragraph",
      "image",
      "button",
    ];

    // Định nghĩa vị trí cho từng thành phần để tránh chồng lấn
    const positions = [
      { xOffset: 130, yOffset: 30 }, // Vị trí cho 'heading'
      { xOffset: 30, yOffset: 110 }, // Vị trí cho 'paragraph'
      { xOffset: 180, yOffset: 220 }, // Vị trí cho 'image'
      { xOffset: 80, yOffset: 400 }, // Vị trí cho 'button'
    ];

    const dish = dishes.sort(() => Math.random() - 0.5)[0];

    componentsToDragIn.forEach((component, index) => {
      setTimeout(() => {
        if (!layoutRef.current) return;

        let componentRef: React.RefObject<HTMLDivElement> | null = null;
        switch (component) {
          case "heading":
            componentRef = headingRef;
            break;
          case "image":
            componentRef = imageRef;
            break;
          case "paragraph":
            componentRef = paragraphRef;
            break;
          case "button":
            componentRef = buttonRef;
            break;
          default:
            break;
        }

        if (!componentRef || !componentRef.current || !layoutRef.current)
          return;

        const componentRect = componentRef.current.getBoundingClientRect();
        const layoutRect = layoutRef.current.getBoundingClientRect();

        const startX = componentRect.left + componentRect.width / 2;
        const startY = componentRect.top + componentRect.height / 2;

        const endX = layoutRect.left + positions[index].xOffset;
        const endY = layoutRect.top + positions[index].yOffset;

        setIsDragging(true);
        setMousePosition({ x: startX, y: startY });
        setDraggedComponent(component);

        // Animate the mouse cursor moving from start to end with easing
        const duration = 2000; // Thời gian hoạt ảnh (ms)
        const frameRate = 60;
        const totalFrames = (duration / 1000) * frameRate;
        let frame = 0;

        const animate = () => {
          frame++;
          const progress = frame / totalFrames;
          const easeProgress = easeOutCubic(progress);
          const currentX = startX + (endX - startX) * easeProgress;
          const currentY = startY + (endY - startY) * easeProgress;
          setMousePosition({ x: currentX, y: currentY });
          if (frame < totalFrames) {
            requestAnimationFrame(animate);
          } else {
            // Hoạt ảnh hoàn tất
            // Thêm thành phần vào droppedItems với hiệu ứng zoom out
            let offsetX = 0;
            let offsetY = 0;

            let content: React.ReactNode = null;

            switch (component) {
              case "heading":
                offsetX = -100;
                offsetY = -20;
                content = (
                  <h2 className="text-2xl font-bold text-black">{dish.name}</h2>
                );
                break;
              case "image":
                offsetX = -150;
                offsetY = -50;
                content = (
                  <Image
                    src={dish.image}
                    width="300"
                    height="200"
                    alt={`${dish.name} - Món ăn đặc sản Việt Nam`}
                    className="pointer-events-none rounded-lg shadow-lg"
                    priority
                  />
                );
                break;
              case "paragraph":
                offsetX = 0;
                offsetY = -50;
                content = (
                  <p className="text-gray-700 max-w-md text-justify">
                    {dish.description}
                  </p>
                );
                break;
              case "button":
                offsetX = -50;
                offsetY = -15;
                content = (
                  <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">
                    Tìm Hiểu Thêm
                  </button>
                );
                break;
              default:
                break;
            }

            const newItem: DroppedItem = {
              id: Date.now() + Math.random(),
              component,
              defaultPosition: {
                x: positions[index].xOffset + offsetX,
                y: positions[index].yOffset + offsetY,
              },
              content,
            };
            setDroppedItems((prevItems) => {
              const isAlreadyAdded = prevItems.some(
                (item) => item.component === component && item.content,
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
      }, index * 3000);
    });
  }, []);

  return (
    <div className="font-sans antialiased text-black bg-gray-50">
      {/* Navigation Bar */}
      <nav className="fixed w-full bg-gray-900 shadow z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Image
            src="/images/logo.png"
            alt="Logo UYU"
            width={50}
            height={32}
            className="object-contain"
          />
          <div className="hidden md:flex space-x-6">
            <Link
              href="#intro"
              className="text-white hover:text-blue-400 transition"
            >
              Giới thiệu
            </Link>
            <Link
              href="#features"
              className="text-white hover:text-blue-400 transition"
            >
              Tính Năng
            </Link>
            <Link
              href="#about"
              className="text-white hover:text-blue-400 transition"
            >
              Về UYU
            </Link>
            <Link
              href="#faq"
              className="text-white hover:text-blue-400 transition"
            >
              FAQ
            </Link>
            <Link
              href="#partners"
              className="text-white hover:text-blue-400 transition"
            >
              Đối tác
            </Link>
          </div>
          <div className="hidden md:flex space-x-4">
            <Link href={"/sign-in"} prefetch>
              <button className="px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                Đăng nhập
              </button>
            </Link>
            <Link href={"/sign-up"} prefetch>
              <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                Đăng ký miễn phí
              </button>
            </Link>
          </div>
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-white focus:outline-none"
            >
              {mobileMenuOpen ? (
                <FaTimes className="h-6 w-6" />
              ) : (
                <FaBars className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-gray-900 shadow">
            <Link
              href="#intro"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Giới thiệu
            </Link>
            <Link
              href="#features"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Tính Năng
            </Link>
            <Link
              href="#about"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Về UYU
            </Link>
            <Link
              href="#faq"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              FAQ
            </Link>
            <Link
              href="#partners"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Đối tác
            </Link>
            <div className="px-4 py-2 border-t border-gray-700">
              <Link href={"/sign-in"} prefetch>
                <button className="w-full mb-2 px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                  Đăng nhập
                </button>
              </Link>
              <Link href={"/sign-up"} prefetch>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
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
        className={`bg-white scroll-mt-20 min-h-screen flex items-center justify-center pt-20  ${styles.area}`}
      >
        <ul className={styles.circles}>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
          <li></li>
        </ul>
        <div className="container mx-auto px-8 flex flex-col md:flex-row items-center">
          {/* Left Content */}
          <div className="w-full md:w-1/2 md:pr-12 text-center md:text-left mb-8 md:mb-0">
            {/* Đổi H1 để chứa từ khóa chính và rút gọn */}
            <h1 className="text-4xl font-bold mb-4 text-black">
              Trình Tạo Website Tùy Chỉnh UYU
            </h1>
            {/* Rút gọn đoạn văn và thêm max-width */}
            <p className="text-lg mb-6 text-gray-700 max-w-lg">
              Tạo trang web đẹp mắt và chuyên nghiệp một cách dễ dàng với giao
              diện trực quan và các tính năng mạnh mẽ của trình tạo website tùy
              chỉnh UYU.
            </p>
            <Link href={"/sign-in"} prefetch>
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-sm">
                Bắt Đầu Ngay
              </button>
            </Link>
          </div>
          {/* Drag and Drop Area - Hidden on Mobile */}
          <div className="w-full md:w-1/2 hidden md:block">
            <div className="flex">
              {/* Toolbar */}
              <div className="w-1/4 bg-gray-800 p-4 rounded-l-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">
                  Thành Phần
                </h3>
                <div className="space-y-4">
                  <div
                    ref={headingRef}
                    draggable
                    onDragStart={(e) => handleDragStart(e, "heading")}
                    onDragEnd={handleDragEnd}
                    className={`bg-blue-600 text-white p-2 rounded cursor-pointer text-center transition transform ${
                      draggingItem === "heading" ? "scale-110 shadow-2xl" : ""
                    }`}
                  >
                    Tiêu Đề
                  </div>
                  <div
                    ref={imageRef}
                    draggable
                    onDragStart={(e) => handleDragStart(e, "image")}
                    onDragEnd={handleDragEnd}
                    className={`bg-blue-600 text-white p-2 rounded cursor-pointer text-center transition transform ${
                      draggingItem === "image" ? "scale-110 shadow-2xl" : ""
                    }`}
                  >
                    Hình Ảnh
                  </div>
                  <div
                    ref={paragraphRef}
                    draggable
                    onDragStart={(e) => handleDragStart(e, "paragraph")}
                    onDragEnd={handleDragEnd}
                    className={`bg-blue-600 text-white p-2 rounded cursor-pointer text-center transition transform ${
                      draggingItem === "paragraph" ? "scale-110 shadow-2xl" : ""
                    }`}
                  >
                    Nội Dung
                  </div>
                  <div
                    ref={buttonRef}
                    draggable
                    onDragStart={(e) => handleDragStart(e, "button")}
                    onDragEnd={handleDragEnd}
                    className={`bg-blue-600 text-white p-2 rounded cursor-pointer text-center transition transform ${
                      draggingItem === "button" ? "scale-110 shadow-2xl" : ""
                    }`}
                  >
                    Nút Bấm
                  </div>
                </div>
              </div>
              {/* Layout Area */}
              <div
                id="layout"
                ref={layoutRef}
                className={`bg-opacity-50 w-3/4 bg-white border border-dashed border-gray-400 p-4 rounded-r-lg min-h-[500px] overflow-hidden relative transition-shadow duration-300 ${
                  isLayoutHovered ? "shadow-2xl border-blue-600" : ""
                }`}
                onDrop={(e) => {
                  handleDrop(e);
                  setIsLayoutHovered(false);
                }}
                onDragOver={allowDrop}
                onDragLeave={handleDragLeave}
              >
                {droppedItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <p className="text-gray-500 text-base mb-4">
                      Kéo thả thành phần để trải nghiệm
                    </p>
                  </div>
                ) : (
                  droppedItems.map((item) => (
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
                            {item.component === "heading" && (
                              <h2 className="text-xl font-bold text-black">
                                Tiêu đề mới
                              </h2>
                            )}
                            {item.component === "image" && (
                              <Image
                                src={"/images/about.png"}
                                width="300"
                                height="200"
                                alt="Hình ảnh trình tạo website tùy chỉnh"
                                className="pointer-events-none"
                              />
                            )}
                            {item.component === "paragraph" && (
                              <p className="text-gray-700 max-w-sm">
                                Nội dung mới cho trình tạo website tùy chỉnh của
                                bạn.
                              </p>
                            )}
                            {item.component === "button" && (
                              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">
                                Nút mới
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </Rnd>
                  ))
                )}

                {/* Mouse Cursor Icon and Component Being Dragged */}
                {isDragging && mousePosition && (
                  <>
                    <div
                      className="fixed z-50 pointer-events-none"
                      style={{
                        left: mousePosition.x,
                        top: mousePosition.y,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {/* Sử dụng Heroicons - HandIcon đại diện cho việc nắm kéo */}
                      <CursorArrowRaysIcon className="h-8 w-8 text-blue-600 animate-pulse" />
                    </div>
                    {draggedComponent && (
                      <div
                        className="fixed z-40 pointer-events-none"
                        style={{
                          left: mousePosition.x,
                          top: mousePosition.y + 40,
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        {draggedComponent === "heading" && (
                          <h2 className="text-xl font-bold text-black bg-white p-2 rounded shadow-lg scale-110 transition-transform">
                            Tiêu đề
                          </h2>
                        )}
                        {draggedComponent === "image" && (
                          <div className="w-32 h-20 bg-gray-200 rounded flex items-center justify-center shadow-lg scale-110 transition-transform">
                            <span className="text-gray-500">Hình ảnh</span>
                          </div>
                        )}
                        {draggedComponent === "paragraph" && (
                          <p className="text-gray-700 bg-white p-2 rounded shadow-lg scale-110 transition-transform">
                            Nội dung
                          </p>
                        )}
                        {draggedComponent === "button" && (
                          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm shadow-lg scale-110 transition-transform">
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
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Tính Năng Nổi Bật của Trình Tạo Website Tùy Chỉnh UYU
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaRegSmile size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Kéo Thả Trực Quan
                </h3>
                <p className="text-gray-600">
                  Dễ dàng tạo layout bằng cách kéo thả các thành phần trong
                  trình tạo.
                </p>
              </div>
            </div>

            {/* Feature 2 - URL Tùy Chỉnh Thoải Mái */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaLink size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  URL Tùy Chỉnh Thoải Mái
                </h3>
                <p className="text-gray-600">
                  Dễ dàng tạo và chỉnh sửa đường dẫn website, giúp người dùng dễ
                  nhớ và tìm kiếm hơn.
                </p>
              </div>
            </div>

            {/* Feature 3 - Tạo Component */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaCubes size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Tạo Component
                </h3>
                <p className="text-gray-600">
                  Tự do xây dựng và tái sử dụng các component tùy chỉnh cho
                  website của bạn.
                </p>
              </div>
            </div>

            {/* Feature 4 - Thiết Kế Đáp Ứng */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaMobileAlt size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Thiết Kế Đáp Ứng
                </h3>
                <p className="text-gray-600">
                  Đảm bảo website của bạn hiển thị tốt trên mọi thiết bị, từ máy
                  tính để bàn đến di động.
                </p>
              </div>
            </div>

            {/* Feature 5 - Tối Ưu SEO */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaSearch size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Tối Ưu SEO
                </h3>
                <p className="text-gray-600">
                  Các trang web được tạo ra với trình tạo website tùy chỉnh đều
                  tối ưu hóa cho công cụ tìm kiếm.
                </p>
              </div>
            </div>

            {/* Feature 6 - Bảo Mật Cao */}
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaShieldAlt size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Bảo Mật Cao
                </h3>
                <p className="text-gray-600">
                  Bảo vệ dữ liệu và thông tin người dùng với các tiêu chuẩn bảo
                  mật tiên tiến trong trình tạo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 bg-white scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-8 text-center text-black">
            Về UYU - Trình Tạo Website Tùy Chỉnh
          </h2>
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 md:pr-8">
              <Image
                src={"/images/about.png"}
                width="600"
                height="500"
                alt="Sứ mệnh của trình tạo website tùy chỉnh UYU"
                className="w-full md:max-w-xl rounded-lg shadow-lg mb-6 md:mb-0 object-cover"
                priority
              />
            </div>
            <div className="md:w-1/2">
              <p className="mb-6 text-gray-700 text-lg">
                UYU được thành lập với sứ mệnh mang đến giải pháp thiết kế
                website đơn giản và hiệu quả cho mọi người. Chúng tôi tin rằng
                bất kỳ ai cũng có thể tạo ra website của riêng mình mà không cần
                kiến thức lập trình thông qua trình tạo website tùy chỉnh của
                UYU.
              </p>
              <p className="mb-6 text-gray-700 text-lg">
                Với giao diện kéo thả trực quan, thư viện mẫu phong phú và công
                nghệ tiên tiến, trình tạo website tùy chỉnh UYU giúp bạn biến ý
                tưởng thành hiện thực một cách nhanh chóng.
              </p>
              <p className="text-gray-700 text-lg">
                Hãy cùng UYU khám phá và sáng tạo, xây dựng nên những website
                độc đáo và chuyên nghiệp với trình tạo website tùy chỉnh của
                chúng tôi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 bg-gray-100 scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Câu Hỏi Thường Gặp về Trình Tạo Website Tùy Chỉnh UYU
          </h2>
          <ul className="space-y-6">
            {/* Question 1 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Trình tạo
                website UYU có miễn phí không?
              </h3>
              <p className="mt-2 text-gray-600">
                Vâng, trình tạo website UYU cung cấp gói miễn phí với đầy đủ các
                tính năng cơ bản để bạn có thể bắt đầu tạo website của mình mà
                không mất phí.
              </p>
            </li>
            {/* Question 2 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi có thể
                tạo blog với trình tạo website UYU không?
              </h3>
              <p className="mt-2 text-gray-600">
                Chắc chắn rồi! Trình tạo website UYU hỗ trợ việc tạo và quản lý
                blog một cách dễ dàng với các mẫu thiết kế chuyên nghiệp và công
                cụ quản lý nội dung mạnh mẽ.
              </p>
            </li>
            {/* Question 3 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi có thể
                trình bày online với trình tạo website UYU không?
              </h3>
              <p className="mt-2 text-gray-600">
                Vâng, bạn có thể tạo các trang trình bày chuyên nghiệp và chia
                sẻ chúng trực tuyến một cách dễ dàng thông qua trình tạo website
                UYU.
              </p>
            </li>
            {/* Question 4 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi cần kỹ
                năng lập trình để sử dụng trình tạo website UYU không?
              </h3>
              <p className="mt-2 text-gray-600">
                Không, trình tạo website UYU được thiết kế để mọi người đều có
                thể sử dụng mà không cần kiến thức lập trình. Giao diện kéo thả
                trực quan giúp bạn dễ dàng tạo và tùy chỉnh website theo ý muốn.
              </p>
            </li>
            {/* Question 5 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Trình tạo
                website UYU có hỗ trợ trỏ tên miền miễn phí không?
              </h3>
              <p className="mt-2 text-gray-600">
                Vâng, UYU cung cấp dịch vụ trỏ tên miền miễn phí cho người dùng
                sử dụng trình tạo website. Bạn có thể dễ dàng kết nối tên miền
                cá nhân của mình với website được tạo ra thông qua UYU.
              </p>
            </li>
            {/* Question 6 */}
            <li className="border-b border-gray-300 pb-4">
              <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
                <FaQuestionCircle className="mr-2 text-blue-500" /> Tôi có thể
                sử dụng tên miền phụ `.uyu.vn` với trình tạo website UYU không?
              </h3>
              <p className="mt-2 text-gray-600">
                Có, UYU hỗ trợ sử dụng tên miền phụ `.uyu.vn` cho các website
                được tạo ra miễn phí theo mặc định, tuy nhiên cần tuân thủ chính
                sách.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* Partners Section */}
      <section id="partners" className="py-16 bg-white scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12 text-black">
            Đối tác của chúng tôi với Trình Tạo Website Tùy Chỉnh UYU
          </h2>
          <div className="flex flex-wrap justify-center">
            {/* Partner Logos */}
            {[...Array(12)].map((_, index) => (
              <div key={index} className="w-1/2 md:w-1/4 p-4">
                <Image
                  src={`https://picsum.photos/200/100?random=${index}`}
                  alt={`Đối tác ${index + 1} - Trình tạo website tùy chỉnh UYU`}
                  width={200} // chiều rộng của hình ảnh
                  height={100} // chiều cao của hình ảnh
                  className="mx-auto grayscale hover:grayscale-0 transition transform hover:scale-105"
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
            <Link
              href="/terms"
              className="mx-2 text-gray-400 hover:text-white hover:underline"
              prefetch
            >
              Điều khoản Dịch vụ
            </Link>
            <span className="text-gray-400">|</span>
            <Link
              href="/privacy"
              className="mx-2 text-gray-400 hover:text-white hover:underline"
              prefetch
            >
              Chính sách Bảo mật
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
