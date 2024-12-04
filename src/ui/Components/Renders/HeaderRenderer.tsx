import React, { useEffect, useRef, useState } from "react";
import { HeaderType, MenuItem } from "@/types/layout";
import Link from "next/link";
import { RenderComponentProps } from "@/types/editor";
import { FaBars, FaTimes } from "react-icons/fa";
import { useCompSectionStore } from "@/stores/useCompSectionStore";
import { scrollToSection } from "@/utils/commonUltils";

const HeaderRenderer: React.FC<RenderComponentProps> = ({
  data,
  isMobile,
  isTablet,
  pageOptions = [],
  isPreview = false,
}) => {
  const {
    logoText = "Logo",
    logoColor = "#ffffff",
    menuItems = [],
    headerBackgroundColor = "#111827",
    menuTextColor = "#d1d5db",
    menuHoverColor = "#ffffff",
    menuFontSize = 16,
    menuFontWeight = "normal",
  } = data as HeaderType;

  const sectionIds = useCompSectionStore((state) => state.sectionIds);

  const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [hoverKey, setHoverKey] = useState("");

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      mobileMenuRef.current &&
      !mobileMenuRef.current.contains(event.target as Node)
    ) {
      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  const fontWeightMapping: { [key: string]: string } = {
    normal: "font-normal",
    bold: "font-bold",
    bolder: "font-extrabold",
    lighter: "font-light",
  };

  const getPath = (item: MenuItem): string => {
    const { type, link, pageId, sectionId } = item;
    if (type === "page") {
      const page = pageOptions.find((p) => p.id === pageId);
      if (page) {
        return `/${page.path}`;
      } else {
        return "#";
      }
    } else if (link) {
      return link;
    } else if (type === "section") {
      return `#${sectionId ? sectionIds[sectionId] : ""}`;
    } else {
      return "/";
    }
  };

  const handleMenuClick = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLDivElement, MouseEvent>,
    item: MenuItem,
  ) => {
    if (item.type === "section") {
      e.preventDefault();
      scrollToSection(item.sectionId ? sectionIds[item.sectionId] : "");
      if (isMobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }
  };

  /**
   * Hàm render các mục menu.
   * Nếu là chế độ preview, hiển thị thông báo.
   * Nếu loại mục là 'section', thêm trình xử lý sự kiện cuộn mượt mà.
   * Ngược lại, sử dụng Link của Next.js như bình thường.
   */
  const renderMenu = (type: string) =>
    menuItems.map((item) => {
      const link = isPreview ? "#" : getPath(item);
      const key = `${type}-${item.id}`;

      if (isPreview) {
        return (
          <div
            key={key}
            onClick={() => {
              alert(
                `Link này sẽ mở trang [${getPath(item)}] sau khi xuất bản.`,
              );
            }}
            className={`${menuFontWeight ? fontWeightMapping[menuFontWeight] : ""} transition-colors duration-300`}
            style={{
              color: hoverKey === key ? menuHoverColor : menuTextColor,
              fontSize: menuFontSize,
              cursor: "pointer", // Thêm con trỏ để người dùng biết đây là mục có thể nhấp
            }}
            onMouseEnter={() => setHoverKey(key)}
            onMouseLeave={() => setHoverKey("")}
          >
            {item.label}
          </div>
        );
      }

      if (item.type === "section") {
        return (
          <Link
            key={key}
            href={link}
            onClick={(e) => handleMenuClick(e, item)}
            className={menuFontWeight ? fontWeightMapping[menuFontWeight] : ""}
            style={{
              color: hoverKey === key ? menuHoverColor : menuTextColor,
              fontSize: menuFontSize,
              transition: "color 0.3s ease",
              cursor: "pointer", // Thêm con trỏ để người dùng biết đây là mục có thể nhấp
            }}
            onMouseEnter={() => setHoverKey(key)}
            onMouseLeave={() => setHoverKey("")}
          >
            {item.label}
          </Link>
        );
      }

      return (
        <Link
          key={key}
          href={link}
          target={item.target}
          rel={link.startsWith("/") ? "" : "noopener noreferrer nofollow"}
          className={menuFontWeight ? fontWeightMapping[menuFontWeight] : ""}
          style={{
            color: hoverKey === key ? menuHoverColor : menuTextColor,
            fontSize: menuFontSize,
            transition: "color 0.3s ease",
          }}
          onMouseEnter={() => setHoverKey(key)}
          onMouseLeave={() => setHoverKey("")}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <header
      style={{
        backgroundColor: headerBackgroundColor ?? "#000000",
      }}
      className={"h-full"}
    >
      <div className="container mx-auto px-4 py-3 h-full flex items-center justify-between">
        <div
          id="logo"
          className="flex items-center text-2xl font-bold"
          style={{ color: logoColor }}
        >
          {logoText}
        </div>

        {isMobile || isTablet ? (
          <button
            id="menuToggle"
            className="focus:outline-none"
            aria-label="Toggle Navigation"
            onClick={toggleMobileMenu}
          >
            {isMobileMenuOpen ? (
              <FaTimes className="w-6 h-6" style={{ color: menuTextColor }} />
            ) : (
              <FaBars className="w-6 h-6" style={{ color: menuTextColor }} />
            )}
          </button>
        ) : (
          <nav id="nav" className="flex space-x-8 items-center">
            {renderMenu("desk")}
          </nav>
        )}
      </div>

      {isMobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobileMenu"
          className={
            isMobile ? "mobile-menu bg-gray-800" : "tablet-menu bg-gray-700"
          }
        >
          <nav className="flex flex-col space-y-4 px-4 py-4">
            {renderMenu("mobile")}
          </nav>
        </div>
      )}
    </header>
  );
};

export default HeaderRenderer;
