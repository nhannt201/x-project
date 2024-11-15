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
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaHeading,
  FaImage,
  FaAlignLeft,
  FaMousePointer,
  FaTimesCircle,
  FaArrowUp,
} from "react-icons/fa";

import { Rnd } from "react-rnd";
import Link from "next/link";
import Image from "next/image";
import styles from "./animation.module.css";

// Import GSAP and ScrollTrigger
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// Interface for DroppedItem
interface DroppedItem {
  id: number;
  component: "heading" | "image" | "paragraph" | "button";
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

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Hàm kiểm tra kích thước màn hình
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768); // Bạn có thể điều chỉnh breakpoint tùy ý
    };

    // Kiểm tra kích thước khi component mount
    handleResize();

    // Thêm sự kiện lắng nghe khi kích thước cửa sổ thay đổi
    window.addEventListener("resize", handleResize);

    // Cleanup khi component unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Cập nhật href dựa trên kích thước màn hình sau khi đổi thứ tự các phần
  const linkHref = "#features";

  // State to manage dropped items
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);

  // Refs
  const layoutRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const backToTopRef = useRef<HTMLButtonElement | null>(null);

  // Refs for toolbar components
  const headingRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const paragraphRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const placeholderRef = useRef<HTMLDivElement | null>(null);

  // State to manage dragging item
  const [draggingItem, setDraggingItem] = useState<
    DroppedItem["component"] | null
  >(null);

  // State to manage hover over layout
  const [isLayoutHovered, setIsLayoutHovered] = useState(false);

  // Handle drop into layout
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingItem(null); // End dragging

    if (!layoutRef.current) {
      console.error("Layout reference is null.");
      return;
    }

    const component = e.dataTransfer.getData(
      "component",
    ) as DroppedItem["component"];

    // Get cursor position relative to layout
    const layoutRect = layoutRef.current.getBoundingClientRect();
    const x = e.clientX - layoutRect.left;
    const y = e.clientY - layoutRect.top;

    // Calculate offsets to center the component
    let offsetX = 0;
    let offsetY = 0;

    switch (component) {
      case "heading":
        offsetX = -50;
        offsetY = -10;
        break;
      case "image":
        offsetX = -75;
        offsetY = -75;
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
      id: Date.now() + Math.random(), // Ensure unique ID
      component,
      defaultPosition: {
        x: x + offsetX,
        y: y + offsetY,
      },
      // Default content for each component
      content: getDefaultContent(component),
    };
    setDroppedItems((prevItems) => [...prevItems, newItem]);
  };

  // Allow drop and highlight layout
  const allowDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsLayoutHovered(true);
  };

  // Handle drag leave
  const handleDragLeave = () => {
    setIsLayoutHovered(false);
  };

  // Handle drag start
  const handleDragStart = (
    e: DragEvent<HTMLDivElement>,
    component: DroppedItem["component"],
  ) => {
    e.dataTransfer.setData("component", component);
    setDraggingItem(component); // Set dragging item
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggingItem(null);
  };

  // Handle delete component
  const handleDelete = (id: number) => {
    setDroppedItems((items) => items.filter((item) => item.id !== id));
  };

  // Thêm hiệu ứng cho phần placeholder
  useEffect(() => {
    const placeholder = placeholderRef.current;

    if (placeholder) {
      gsap.fromTo(
        placeholder,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: placeholder,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }
  }, []);

  // Back to Top button animation
  useEffect(() => {
    const backToTop = backToTopRef.current;
    if (backToTop) {
      gsap.fromTo(
        backToTop,
        { opacity: 0, display: "none" },
        {
          opacity: 1,
          display: "block",
          scrollTrigger: {
            trigger: "#intro",
            start: "bottom top",
            toggleActions: "play none reverse none",
          },
        },
      );
    }
  }, []);

  // Default content for components
  const getDefaultContent = (component: DroppedItem["component"]) => {
    switch (component) {
      case "heading":
        return (
          <h2 className="text-2xl font-bold text-black">
            Chào mừng đến với trang web của chúng tôi
          </h2>
        );
      case "paragraph":
        return (
          <p className="text-gray-700 max-w-sm">
            Chúng tôi cung cấp các giải pháp tốt nhất cho doanh nghiệp của bạn.
            Hãy cùng khám phá những điều tuyệt vời mà chúng tôi mang lại.
          </p>
        );
      case "button":
        return (
          <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-base">
            Tìm hiểu thêm
          </button>
        );
      case "image":
        return (
          <Image
            src={"https://picsum.photos/200/150"}
            width={200}
            height={150}
            alt="Hình ảnh mẫu"
            className="pointer-events-none rounded-lg shadow-lg"
          />
        );
      default:
        return null;
    }
  };

  // Scroll to top function
  const scrollToTop = () => {
    gsap.to(window, {
      scrollTo: { y: 0, autoKill: true },
      duration: 0,
      ease: "power2.out",
    });
  };

  return (
    <div className="font-sans antialiased text-black bg-gray-50">
      {/* Navigation Bar */}
      <nav className="fixed w-full bg-gray-900 shadow z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Image
            src="/images/logo.png"
            alt="Logo UYU"
            width={60}
            height={29}
            priority
            style={{ width: "80px", height: "auto" }} // Adjust width, height is auto
          />

          <div className="hidden md:flex space-x-6">
            <a
              href="#intro"
              className="text-white hover:text-blue-400 transition"
            >
              Giới thiệu
            </a>
            <a
              href="#features"
              className="text-white hover:text-blue-400 transition"
            >
              Tính Năng
            </a>
            <a
              href="#experience"
              className="text-white hover:text-blue-400 transition"
            >
              Trải nghiệm
            </a>
            <a
              href="#about"
              className="text-white hover:text-blue-400 transition"
            >
              Về UYU
            </a>
            <a
              href="#faq"
              className="text-white hover:text-blue-400 transition"
            >
              FAQ
            </a>
            <a
              href="#partners"
              className="text-white hover:text-blue-400 transition"
            >
              Đối tác
            </a>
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
            <a
              href="#intro"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Giới thiệu
            </a>
            <a
              href="#features"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Tính Năng
            </a>
            <a
              href="#experience"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Trải nghiệm
            </a>
            <a
              href="#about"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Về UYU
            </a>
            <a
              href="#faq"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              FAQ
            </a>
            <a
              href="#partners"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Đối tác
            </a>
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
        className={`relative h-screen flex items-center justify-center ${styles.area}`}
      >
        <ul className={styles.circles}>
          {/* Background circles */}
          {Array.from({ length: 10 }).map((_, index) => (
            <li key={index}></li>
          ))}
        </ul>
        <div className="container mx-auto px-8 flex flex-col items-center z-10 text-center">
          {/* Logo or Title */}
          <Image
            src="/images/logo.png"
            alt="Logo UYU"
            width={250}
            height={50}
            priority
            className="mb-6"
            style={{ width: "300px", height: "auto" }}
          />

          <h1 className="text-5xl font-bold mb-4 text-white drop-shadow-lg">
            Trình Tạo Website Tùy Chỉnh
          </h1>
          <p className="text-xl mb-8 text-gray-200 max-w-2xl">
            Biến ý tưởng thành website trong tích tắc, kéo thả thành phần để tạo
            trang. Khám phá sức mạnh của nền tảng ngay hôm nay và tạo dấu ấn
            riêng bạn!
          </p>
          <Link
            href={linkHref}
            className="inline-block px-6 py-3 bg-white hover:bg-gray-200 text-blue-600 rounded-lg transition text-lg cursor-pointer font-semibold"
          >
            Khám Phá Ngay
          </Link>
        </div>
        {/* Down Arrow */}
        <div className="absolute bottom-10">
          <Link href={linkHref}>
            <svg
              className="w-8 h-8 text-white animate-bounce cursor-pointer"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              ></path>
            </svg>
          </Link>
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

      {/* Experience Section */}
      <section
        id="experience"
        className="py-16 bg-gray-100 scroll-mt-20 relative hidden md:block"
      >
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-8 text-center text-black">
            Trải Nghiệm Kéo và Thả
          </h2>
          {/* Drag and Drop Area */}
          <div className="flex justify-center">
            {/* Toolbar */}
            <div
              ref={toolbarRef}
              className="w-1/6 bg-gray-800 p-4 rounded-l-lg flex flex-col items-center"
            >
              <h3 className="text-lg font-semibold mb-4 text-white text-center">
                Thành Phần
              </h3>
              <div className="space-y-4 w-full">
                {[
                  {
                    ref: headingRef,
                    component: "heading",
                    icon: FaHeading,
                    label: "Tiêu Đề",
                  },
                  {
                    ref: imageRef,
                    component: "image",
                    icon: FaImage,
                    label: "Hình Ảnh",
                  },
                  {
                    ref: paragraphRef,
                    component: "paragraph",
                    icon: FaAlignLeft,
                    label: "Nội Dung",
                  },
                  {
                    ref: buttonRef,
                    component: "button",
                    icon: FaMousePointer,
                    label: "Nút Bấm",
                  },
                ].map(({ ref, component, icon: Icon, label }, index) => (
                  <div key={component}>
                    <div
                      ref={ref}
                      draggable
                      onDragStart={(e) =>
                        handleDragStart(
                          e,
                          component as DroppedItem["component"],
                        )
                      }
                      onDragEnd={handleDragEnd}
                      className={`bg-blue-600 text-white p-3 rounded cursor-pointer text-center transition transform ${
                        draggingItem === component ? "scale-105 shadow-2xl" : ""
                      } flex items-center justify-center`}
                    >
                      <Icon className="mr-2" /> {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Layout Area */}
            <div
              id="layout"
              ref={layoutRef}
              className={`w-3/4 bg-white border border-dashed border-gray-400 p-4 rounded-r-lg min-h-[500px] overflow-hidden relative transition-shadow duration-300 ${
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
                <div
                  className="flex flex-col items-center justify-center h-full"
                  ref={placeholderRef}
                >
                  <p className="text-gray-500 text-base mb-4">
                    Kéo thả thành phần vào đây
                  </p>
                  <svg
                    className="w-12 h-12 text-gray-400 animate-bounce"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1"
                      d="M15 13l-5 5m0 0l-5-5m5 5V6"
                    ></path>
                  </svg>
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
                    <div className="relative group">
                      <button
                        className="absolute -top-3 -right-3 bg-gray-800 text-white rounded-full p-1 hover:bg-gray-900 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDelete(item.id)}
                      >
                        <FaTimesCircle />
                      </button>
                      <div className="border border-dashed border-gray-400 p-2">
                        {item.content}
                      </div>
                    </div>
                  </Rnd>
                ))
              )}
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

      {/* Experience Section */}
      {/* Đã được di chuyển lên trên Features */}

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

      <footer className="bg-gray-900 py-10">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-gray-400">
          {/* Logo và thông tin công ty */}
          <div className="space-y-4">
            <Image
              src="/images/coop.png"
              alt="Logo 5Canh"
              width={350}
              height={60}
              className="mb-4 rounded-lg object-contain pointer-events-none"
            />

            <p className="text-white font-semibold">
              Công ty TNHH Công Nghệ Phần Mềm 5Canh
            </p>
            <p className="text-gray-300">Đại diện: Ông Nguyễn Trung Nhẫn</p>
            <p className="text-gray-300">
              Giấy phép kinh doanh số: 1402199210 do Sở Kế hoạch và Đầu tư tỉnh
              Đồng Tháp cấp ngày 20/09/2024
            </p>
            <p className="text-gray-500">
              Copyright &copy; 2024 - 2025 5Canh Software Technology Company.
              All Rights Reserved.
            </p>
          </div>

          {/* Liên kết nhanh */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">
              Liên Kết Nhanh
            </h3>
            <ul>
              <li className="mb-2">
                <Link href="/terms" className="hover:text-white">
                  Điều khoản dịch vụ
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/privacy" className="hover:text-white">
                  Chính sách quyền riêng tư
                </Link>
              </li>
              <li className="mb-2">
                <a href="#intro" className="hover:text-white">
                  Giới thiệu
                </a>
              </li>
              <li className="mb-2">
                <a href="#features" className="hover:text-white">
                  Tính Năng
                </a>
              </li>
              <li className="mb-2">
                <a href="#experience" className="hover:text-white">
                  Trải nghiệm
                </a>
              </li>
              <li className="mb-2">
                <a href="#faq" className="hover:text-white">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
          {/* Mạng xã hội */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">
              Mạng Xã Hội
            </h3>
            <ul>
              <li className="mb-2">
                <Link
                  href="https://facebook.com/5canh"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white flex items-center"
                >
                  <FaFacebookF className="mr-2" /> Facebook
                </Link>
              </li>
              <li className="mb-2">
                <a href="#" className="hover:text-white flex items-center">
                  <FaTwitter className="mr-2" /> Twitter
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="hover:text-white flex items-center">
                  <FaInstagram className="mr-2" /> Instagram
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="hover:text-white flex items-center">
                  <FaYoutube className="mr-2" /> YouTube
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="hover:text-white flex items-center">
                  <FaLinkedinIn className="mr-2" /> LinkedIn
                </a>
              </li>
            </ul>
          </div>
          {/* Chứng nhận */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">
              Chứng Nhận
            </h3>
            {/*<Image
              src="https://i.imgur.com/5jfPlTF.png"
              alt="Chứng nhận 1"
              width={150}
              height={100}
              className="mb-4"
            />*/}

            <Link
              href="//www.dmca.com/Protection/Status.aspx?ID=dcde88ce-ff29-4bc0-bf51-d97f46d6ee79"
              title="DMCA.com Protection Status"
              className="dmca-badge"
              target="_blank"
            >
              <img
                src="https://images.dmca.com/Badges/dmca_protected_sml_120l.png?ID=dcde88ce-ff29-4bc0-bf51-d97f46d6ee79"
                alt="DMCA.com Protection Status"
              />
            </Link>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <button
        ref={backToTopRef}
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-opacity opacity-0"
        style={{ display: "none" }}
      >
        <FaArrowUp />
      </button>
    </div>
  );
}
