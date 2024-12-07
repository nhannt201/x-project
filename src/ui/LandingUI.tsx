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
  FaLink as FaLinkIcon,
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
  FaChevronDown,
  FaChevronUp,
  FaRocket,
  FaPalette,
  FaCheckCircle,
} from "react-icons/fa";

import { Rnd } from "react-rnd";
import Link from "next/link";
import Image from "next/image";
import styles from "../styles/ladi/animation.module.css";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { sendGTMEvent } from "@next/third-parties/google";
import { featuresList } from "@/utils/planUpgradeUltils";
import { formatVNPrice } from "@/utils/paymentUltils";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

interface DroppedItem {
  id: number;
  component: "heading" | "image" | "paragraph" | "button";
  defaultPosition: {
    x: number;
    y: number;
  };
  content?: React.ReactNode;
}

interface PlanFeatures {
  freeDomain: boolean;
  uyuSubdomain: boolean;
  unlimitedBandwidth: boolean;
  storage: number;
  componentLimit: number;
  maxWebsites: number;
  basicComponents: boolean;
  advancedComponents: boolean;
  componentReuse: boolean;
  pages: number;
  seoTools: boolean;
  exportMedia: boolean;
  noAds: boolean;
  advancedFeatures: boolean;
  previewFeatures: boolean;
}

interface PlanUpgradeResponse {
  code: string;
  name: string;
  priceMonthly: number;
  features: PlanFeatures;
}

export default function LandingPageUI({
  servicePackages,
}: {
  servicePackages: PlanUpgradeResponse[];
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);

  const layoutRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const placeholderRef = useRef<HTMLDivElement | null>(null);

  const headingRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const paragraphRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLDivElement | null>(null);

  const [draggingItem, setDraggingItem] = useState<
    DroppedItem["component"] | null
  >(null);
  const [isLayoutHovered, setIsLayoutHovered] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingItem(null);

    if (!layoutRef.current) {
      console.error("Layout reference is null.");
      return;
    }

    const component = e.dataTransfer.getData(
      "component",
    ) as DroppedItem["component"];

    const layoutRect = layoutRef.current.getBoundingClientRect();
    const x = e.clientX - layoutRect.left;
    const y = e.clientY - layoutRect.top;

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
      id: Date.now() + Math.random(),
      component,
      defaultPosition: {
        x: x + offsetX,
        y: y + offsetY,
      },
      content: getDefaultContent(component),
    };
    setDroppedItems((prevItems) => [...prevItems, newItem]);
  };

  const allowDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsLayoutHovered(true);
  };

  const handleDragLeave = () => {
    setIsLayoutHovered(false);
  };

  const handleDragStart = (
    e: DragEvent<HTMLDivElement>,
    component: DroppedItem["component"],
  ) => {
    e.dataTransfer.setData("component", component);
    setDraggingItem(component);
  };

  const handleDragEnd = () => {
    setDraggingItem(null);
  };

  const handleDelete = (id: number) => {
    setDroppedItems((items) => items.filter((item) => item.id !== id));
  };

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

  // Back to top button with state
  const [showBackToTop, setShowBackToTop] = useState(false);

  const handleScroll = () => {
    if (window.scrollY > 200) {
      setShowBackToTop(true);
    } else {
      setShowBackToTop(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setActiveFAQ(activeFAQ === index ? null : index);
    sendGTMEvent({
      event: "toggleFAQ",
      value: `clicked_toggle_index_${index}`,
    });
  };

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
            src={"/images/about.png"}
            width={200}
            height={150}
            alt="Hình ảnh mẫu"
            className="pointer-events-none rounded-lg shadow-lg"
            priority={true}
          />
        );
      default:
        return null;
    }
  };

  const examples = [
    {
      name: "Cửa hàng cổ điển",
      path: "classic-store",
      imageUrl: "https://cdn.uyu.vn/template/classic-store/preview.png",
      content: "Trang giới thiệu cửa hàng đơn giản",
    },
    {
      name: "Công ty Fortress",
      path: "fortress-company",
      imageUrl: "https://cdn.uyu.vn/template/fortress/preview.png",
      content: "Trang giới thiệu công ty",
    },
    {
      name: "CrestFund",
      path: "crest-fund",
      imageUrl: "https://cdn.uyu.vn/template/crestfund/preview.png",
      content: "Trang giới thiệu công ty, nhóm",
    },
    {
      name: "Danh mục cá nhân Thị A",
      path: "danh-muc-ca-nhan-thi-a",
      imageUrl: "https://cdn.uyu.vn/template/portfolio/preview.png",
      content: "Trang giới thiệu cá nhân",
    },
  ];

  return (
    <div className="font-sans antialiased text-black bg-gray-50">
      {/* Thanh điều hướng */}
      <nav className="fixed w-full bg-gray-900 shadow z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="#intro">
            <Image
              src="/images/logo.png"
              alt="Logo UYU"
              width={60}
              height={29}
              priority
              style={{ width: "80px", height: "auto" }}
            />
          </Link>

          <div className="hidden md:flex space-x-6 whitespace-nowrap">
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
              href="#pricing"
              className="text-white hover:text-blue-400 transition"
            >
              Bảng Giá
            </Link>
            <Link
              href="#how-it-works"
              className="text-white hover:text-blue-400 transition"
            >
              Cách Hoạt Động
            </Link>
            {/* Ẩn Trải nghiệm trên mobile, chỉ hiện từ md trở lên */}
            <Link
              href="#experience"
              className="text-white hover:text-blue-400 transition"
            >
              Trải nghiệm
            </Link>
            <Link
              href="#examples"
              className="text-white hover:text-blue-400 transition"
            >
              Trang Mẫu
            </Link>
            <Link
              href="#faq"
              className="text-white hover:text-blue-400 transition"
            >
              FAQ
            </Link>
          </div>
          <div className="hidden md:flex space-x-4">
            <Link
              href="/sign-in"
              prefetch
              onClick={() =>
                sendGTMEvent({
                  event: "btnSignIn",
                  value: "clicked_sign_in_desk",
                })
              }
            >
              <button className="px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                Đăng nhập
              </button>
            </Link>
            <Link
              href="/sign-up"
              prefetch
              onClick={() =>
                sendGTMEvent({
                  event: "btnSignUp",
                  value: "clicked_sign_up_desk",
                })
              }
            >
              <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                Bắt đầu ngay
              </button>
            </Link>
          </div>
          {/* Menu mobile */}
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
              href="#pricing"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Bảng Giá
            </Link>
            <Link
              href="#how-it-works"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Cách Hoạt Động
            </Link>
            {/* Không hiện trải nghiệm trên mobile */}
            <Link
              href="#examples"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              Trang Mẫu
            </Link>
            <Link
              href="#faq"
              className="block px-4 py-2 text-white hover:bg-gray-700"
            >
              FAQ
            </Link>
            <div className="px-4 py-2 border-t border-gray-700">
              <Link
                href="/sign-in"
                prefetch
                onClick={() =>
                  sendGTMEvent({
                    event: "btnSignIn",
                    value: "clicked_sign_in_mobile",
                  })
                }
              >
                <button className="w-full mb-2 px-4 py-2 border border-white text-white rounded hover:bg-white hover:text-black transition">
                  Đăng nhập
                </button>
              </Link>
              <Link
                href="/sign-up"
                prefetch
                onClick={() =>
                  sendGTMEvent({
                    event: "btnSignUp",
                    value: "clicked_sign_up_mobile",
                  })
                }
              >
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                  Bắt đầu ngay
                </button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Intro */}
      <section
        id="intro"
        className={`relative h-screen flex items-center justify-center ${styles.area}`}
      >
        <ul className={styles.circles}>
          {Array.from({ length: 10 }).map((_, index) => (
            <li key={index}></li>
          ))}
        </ul>
        <div className="container mx-auto px-8 flex flex-col items-center z-10 text-center">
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
            href="/sign-up"
            className="inline-block px-6 py-3 bg-white hover:bg-gray-200 text-blue-600 rounded-lg transition text-lg cursor-pointer font-semibold"
            onClick={() =>
              sendGTMEvent({
                event: "btnSignUp",
                value: "clicked_sign_up_intro",
              })
            }
          >
            Khởi tạo website
          </Link>
        </div>
        <div className="absolute bottom-10">
          <Link
            href="#features"
            onClick={() =>
              sendGTMEvent({
                event: "btnArrowDown",
                value: "clicked_arrow_down_intro",
              })
            }
          >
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

      {/* Features */}
      <section id="features" className="py-16 bg-gray-100 scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Tính Năng Nổi Bật
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaLinkIcon size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  URL Tùy Chỉnh Thoải Mái
                </h3>
                <p className="text-gray-600">
                  Dễ dàng tạo và chỉnh sửa đường dẫn website, giúp người dùng dễ
                  nhớ hơn.
                </p>
              </div>
            </div>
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
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaMobileAlt size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Thiết Kế Đáp Ứng
                </h3>
                <p className="text-gray-600">
                  Đảm bảo website hiển thị tốt trên mọi thiết bị.
                </p>
              </div>
            </div>
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaSearch size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Tối Ưu SEO
                </h3>
                <p className="text-gray-600">
                  Các trang web tạo ra đều được tối ưu hóa cho công cụ tìm kiếm.
                </p>
              </div>
            </div>
            <div className="p-4">
              <div className="bg-white p-6 rounded-lg text-center hover:shadow-2xl transition transform hover:-translate-y-1">
                <div className="flex justify-center mb-4 text-blue-600">
                  <FaShieldAlt size={48} />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">
                  Bảo Mật Cao
                </h3>
                <p className="text-gray-600">
                  Bảo vệ dữ liệu với các tiêu chuẩn bảo mật tiên tiến.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bảng Giá */}
      <section id="pricing" className="py-16 bg-white scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Bảng Giá Các Gói Dịch Vụ
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg shadow-lg">
              <thead>
                <tr>
                  <th className="px-6 py-4 border-b-2 border-gray-300 text-left text-gray-700">
                    Đặc điểm
                  </th>
                  {servicePackages.map((pkg) => (
                    <th
                      key={pkg.code}
                      className="px-6 py-4 border-b-2 border-gray-300 text-center bg-gray-50 hover:bg-gray-100 transition-colors duration-300"
                    >
                      <div className="text-2xl font-semibold text-blue-600">
                        {pkg.name}
                      </div>
                      {pkg.priceMonthly > 0 ? (
                        <div className="text-lg text-gray-600">
                          {formatVNPrice(pkg.priceMonthly)} / tháng
                        </div>
                      ) : (
                        <div className="text-lg text-green-500">Miễn phí</div>
                      )}
                      <div className="text-sm text-gray-500">
                        Giá đã bao gồm VAT
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {featuresList.map((feature) => (
                  <tr key={feature.key} className="hover:bg-gray-100">
                    <td className="px-6 py-4 border-b border-gray-200 text-left text-gray-700">
                      {feature.name}
                    </td>
                    {servicePackages.map((pkg) => {
                      const value = pkg.features[feature.key];

                      let displayValue: React.ReactNode;

                      switch (feature.key) {
                        case "storage":
                          const formatValue = Number(value);
                          displayValue =
                            formatValue >= 1000
                              ? `${formatValue / 1000} GB`
                              : `${formatValue} MB`;
                          break;
                        case "pages":
                        case "componentLimit":
                        case "maxWebsites":
                          displayValue = value;
                          break;
                        default:
                          if (typeof value === "boolean") {
                            displayValue = value ? (
                              <FaCheckCircle className="text-green-500 inline-block" />
                            ) : (
                              <FaTimesCircle className="text-red-500 inline-block" />
                            );
                          } else {
                            displayValue = value;
                          }
                          break;
                      }

                      return (
                        <td
                          key={pkg.code}
                          className="px-6 py-4 border-b border-gray-200 text-center"
                        >
                          {displayValue}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Cách Hoạt Động */}
      <section id="how-it-works" className="py-16 bg-white scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Cách Hoạt Động
          </h2>
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/3 p-4 text-center">
              <FaCheckCircle className="text-blue-600 text-6xl mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Đăng Ký Tài Khoản</h3>
              <p className="text-gray-700">
                Tạo tài khoản miễn phí chỉ với vài bước đơn giản.
              </p>
            </div>
            <div className="hidden md:block md:w-1/12 text-center">
              <FaArrowUp className="text-gray-400 text-4xl transform rotate-90 mt-16" />
            </div>
            <div className="md:w-1/3 p-4 text-center">
              <FaPalette className="text-blue-600 text-6xl mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2">
                Chọn Mẫu & Tùy Chỉnh
              </h3>
              <p className="text-gray-700">
                Lựa chọn từ nhiều mẫu đẹp mắt và tùy chỉnh theo ý thích.
              </p>
            </div>
            <div className="hidden md:block md:w-1/12 text-center">
              <FaArrowUp className="text-gray-400 text-4xl transform rotate-90 mt-16" />
            </div>
            <div className="md:w-1/3 p-4 text-center">
              <FaRocket className="text-blue-600 text-6xl mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Xuất Bản Website</h3>
              <p className="text-gray-700">
                Xuất bản trang chỉ với một cú nhấp và chia sẻ ngay.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trải Nghiệm (chỉ hiện trên tablet trở lên) */}
      <section
        id="experience"
        className="py-16 bg-gray-100 scroll-mt-20 relative hidden md:block"
      >
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-8 text-center text-black">
            Trải Nghiệm Kéo và Thả
          </h2>
          <div className="flex justify-center">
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
                    component: "heading" as const,
                    icon: FaHeading,
                    label: "Tiêu Đề",
                  },
                  {
                    ref: imageRef,
                    component: "image" as const,
                    icon: FaImage,
                    label: "Hình Ảnh",
                  },
                  {
                    ref: paragraphRef,
                    component: "paragraph" as const,
                    icon: FaAlignLeft,
                    label: "Nội Dung",
                  },
                  {
                    ref: buttonRef,
                    component: "button" as const,
                    icon: FaMousePointer,
                    label: "Nút Bấm",
                  },
                ].map(({ ref, component, icon: Icon, label }, index) => (
                  <div key={component}>
                    <div
                      ref={ref}
                      draggable
                      onDragStart={(e) => handleDragStart(e, component)}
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

      {/* Trang Mẫu */}
      <section id="examples" className="py-16 bg-white scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12 text-black">
            Trang Mẫu Được Tạo Bởi UYU
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {examples.map((ex, index) => (
              <Link
                key={index}
                href={`/templates/${ex.path}`}
                prefetch
                target="_blank"
                className="bg-gray-100 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1"
              >
                <Image
                  src={`${ex.imageUrl}`}
                  alt={`Trang mẫu ${ex.name} - UYU`}
                  width={600}
                  height={400}
                  className="w-full h-48 object-cover"
                  priority={true}
                />
                <div className="p-4">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {ex.name}
                  </h3>
                  <p className="text-gray-600">{ex.content}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 bg-gray-100 scroll-mt-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold mb-12 text-center text-black">
            Câu Hỏi Thường Gặp về Trình Tạo Website UYU
          </h2>
          <div className="space-y-4">
            {[
              {
                question: "Trình tạo website UYU có miễn phí không?",
                answer:
                  "Vâng, UYU cung cấp gói miễn phí với các tính năng cơ bản, giúp bạn bắt đầu tạo website ngay.",
              },
              {
                question: "Tôi có thể tạo blog với UYU không?",
                answer:
                  "Chắc chắn! Bạn có thể tạo và tùy chỉnh blog theo sở thích thông qua giao diện kéo thả và công cụ SEO.",
              },
              {
                question: "Tôi có thể trình bày online với UYU không?",
                answer:
                  "Vâng, bạn có thể tạo các trang trình bày chuyên nghiệp và chia sẻ trực tuyến dễ dàng.",
              },
              {
                question: "Tôi cần kỹ năng lập trình để sử dụng UYU không?",
                answer:
                  "Không cần. UYU thiết kế cho mọi người, không cần kiến thức lập trình.",
              },
              {
                question: "UYU có hỗ trợ trỏ tên miền miễn phí không?",
                answer:
                  "Vâng, UYU hỗ trợ trỏ tên miền miễn phí. Bạn có thể dễ dàng kết nối tên miền cá nhân.",
              },
              {
                question: "Tôi có thể sử dụng tên miền phụ `.uyu.vn` không?",
                answer:
                  "Có, bạn có thể sử dụng tên miền phụ `.uyu.vn` miễn phí, tuân thủ chính sách của chúng tôi.",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md overflow-hidden"
              >
                <button
                  className="w-full text-left px-6 py-4 flex items-center justify-between focus:outline-none hover:bg-gray-100"
                  onClick={() => toggleFAQ(index)}
                >
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <FaQuestionCircle className="mr-2 text-blue-500" />{" "}
                    {item.question}
                  </h3>
                  {activeFAQ === index ? (
                    <FaChevronUp className="text-gray-500" />
                  ) : (
                    <FaChevronDown className="text-gray-500" />
                  )}
                </button>
                {activeFAQ === index && (
                  <div className="px-6 py-4 border-t border-gray-200">
                    <p className="text-gray-600">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA cuối trang */}
      <section id="final-cta" className="py-16 bg-gray-800 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Đừng chần chừ, hãy bắt đầu với UYU ngay!
          </h2>
          <Link
            href="/sign-up"
            prefetch
            onClick={() => {
              sendGTMEvent({
                event: "btnCTA",
                value: `clicked_cta_footer`,
              });
            }}
          >
            <button className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300">
              Thử ngay miễn phí
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-10">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-gray-400">
          <div className="space-y-4">
            <p className="text-white font-semibold">
              Công ty TNHH Công Nghệ Phần Mềm 5Canh
            </p>
            <p className="text-gray-300">
              Đại diện:{" "}
              <span className="font-semibold">Ông Nguyễn Trung Nhẫn</span>
            </p>
            <p className="text-gray-300">
              Giấy phép kinh doanh số:{" "}
              <span className="font-semibold">1402199210</span> do Sở Kế hoạch
              và Đầu tư tỉnh Đồng Tháp cấp ngày{" "}
              <span className="font-semibold">20/09/2024</span>
            </p>
            <p className="text-gray-300">
              <span className="font-semibold">UYU</span> là sản phẩm của{" "}
              <span className="font-semibold">5Canh</span>
            </p>
            <p className="text-gray-500">
              Copyright &copy; 2024 - 2025 5Canh Software Technology Company.
              All Rights Reserved.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">
              Liên Kết Nhanh
            </h3>
            <ul>
              <li className="mb-2">
                <Link
                  href="/terms"
                  className="hover:text-white"
                  onClick={() => {
                    sendGTMEvent({
                      event: "linkTerms",
                      value: `clicked_link_terms`,
                    });
                  }}
                >
                  Điều khoản dịch vụ
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  href="/privacy"
                  className="hover:text-white"
                  onClick={() => {
                    sendGTMEvent({
                      event: "linkPrivacy",
                      value: `clicked_link_private`,
                    });
                  }}
                >
                  Chính sách quyền riêng tư
                </Link>
              </li>
              <li className="mb-2">
                <Link href="#intro" className="hover:text-white">
                  Giới thiệu
                </Link>
              </li>
              <li className="mb-2">
                <Link href="#features" className="hover:text-white">
                  Tính Năng
                </Link>
              </li>
              <li className="mb-2">
                <Link href="#pricing" className="hover:text-white">
                  Bảng Giá
                </Link>
              </li>
            </ul>
          </div>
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
                <Link
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white flex items-center"
                >
                  <FaTwitter className="mr-2" /> Twitter
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white flex items-center"
                >
                  <FaInstagram className="mr-2" /> Instagram
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white flex items-center"
                >
                  <FaYoutube className="mr-2" /> YouTube
                </Link>
              </li>
              <li className="mb-2">
                <Link
                  href="https://www.linkedin.com/company/5canh"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white flex items-center"
                >
                  <FaLinkedinIn className="mr-2" /> LinkedIn
                </Link>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <h3 className="text-lg font-semibold mb-4 text-white">
              Đăng Ký và Chứng Nhận
            </h3>
            <Link
              href="//www.dmca.com/Protection/Status.aspx?ID=dcde88ce-ff29-4bc0-bf51-d97f46d6ee79"
              title="DMCA.com Protection Status"
              className="dmca-badge"
              target="_blank"
            >
              <Image
                src="https://images.dmca.com/Badges/dmca_protected_sml_120l.png?ID=dcde88ce-ff29-4bc0-bf51-d97f46d6ee79"
                alt="DMCA.com Protection Status"
                width={121}
                height={24}
                priority={true}
              />
            </Link>
          </div>
        </div>
      </footer>

      {/* Nút Back to Top */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-opacity duration-300 ${
          showBackToTop ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <FaArrowUp />
      </button>
    </div>
  );
}
