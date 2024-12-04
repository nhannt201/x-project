// components/MenuRenderer.tsx

import React, { useEffect, useRef, useState } from "react";
import { MenuType, MenuItem } from "@/types/layout";
import Link from "next/link";
import { RenderComponentProps } from "@/types/editor";
import { FaBars, FaTimes } from "react-icons/fa";
import { useCompSectionStore } from "@/stores/useCompSectionStore";
import { scrollToSection } from "@/utils/commonUltils";

const MenuRenderer: React.FC<RenderComponentProps> = ({
  data,
  isMobile,
  isTablet,
  pageOptions = [],
  isPreview = false,
}) => {
  const {
    orientation = "horizontal",
    menuItems = [],
    menuTextColor = "#000000",
    menuHoverColor = "#555555",
    menuFontSize = 16,
    menuFontWeight = "normal",
    menuItemSpacing = 4, // Giá trị mặc định
    headerBackgroundColor = "#ffffff", // Giá trị mặc định
    menuAlignment = "left", // Giá trị mặc định
    menuPadding = 10, // Giá trị mặc định (px)
  } = data as MenuType;

  const sectionIds = useCompSectionStore((state) => state.sectionIds);

  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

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

  // Định nghĩa lớp trọng lượng font sử dụng Tailwind CSS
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

  const renderMenuItem = (item: MenuItem) => {
    const link = isPreview ? "#" : getPath(item);
    const key = item.id;

    const MenuContent = () => (
      <div
        className={`flex items-center justify-center w-full h-full ${
          fontWeightMapping[menuFontWeight] || "font-normal"
        }`}
        style={{
          color: hoveredItemId === key ? menuHoverColor : menuTextColor,
          fontSize: `${menuFontSize}px`,
        }}
      >
        {item.label}
      </div>
    );

    if (isPreview) {
      return (
        <div
          key={key}
          className="cursor-pointer w-full h-full"
          onClick={() => {
            alert(`Link này sẽ mở trang [${getPath(item)}] sau khi xuất bản.`);
          }}
          onMouseEnter={() => setHoveredItemId(key)}
          onMouseLeave={() => setHoveredItemId(null)}
          style={{
            backgroundColor:
              hoveredItemId === key
                ? item.menuItemHoverBackgroundColor || "transparent"
                : "transparent",
            padding:
              orientation === "horizontal"
                ? `0px ${menuPadding}px`
                : `${menuPadding}px 0px`,
            borderRadius: "4px",
            boxSizing: "border-box",
            width: orientation === "vertical" ? "100%" : "auto",
            height: orientation === "horizontal" ? "100%" : "auto",
            transition: "background-color 0.3s",
          }}
        >
          <MenuContent />
        </div>
      );
    }

    const isInternal = link.startsWith("/") || link.startsWith("#");

    if (isInternal) {
      return (
        <Link
          key={key}
          href={link}
          target={item.target}
          onClick={(e) => {
            handleMenuClick(e, item);
          }}
          className="block w-full h-full"
          onMouseEnter={() => setHoveredItemId(key)}
          onMouseLeave={() => setHoveredItemId(null)}
          style={{
            backgroundColor:
              hoveredItemId === key
                ? item.menuItemHoverBackgroundColor || "transparent"
                : "transparent",
            padding:
              orientation === "horizontal"
                ? `0px ${menuPadding}px`
                : `${menuPadding}px 0px`,
            borderRadius: "4px",
            boxSizing: "border-box",
            width: orientation === "vertical" ? "100%" : "auto",
            height: orientation === "horizontal" ? "100%" : "auto",
            transition: "background-color 0.3s",
            textDecoration: "none",
          }}
        >
          <MenuContent />
        </Link>
      );
    } else {
      return (
        <Link
          key={key}
          href={link}
          target={item.target}
          rel={
            item.target === "_blank"
              ? "noopener noreferrer nofollow"
              : undefined
          }
          className="block w-full h-full"
          onMouseEnter={() => setHoveredItemId(key)}
          onMouseLeave={() => setHoveredItemId(null)}
          style={{
            backgroundColor:
              hoveredItemId === key
                ? item.menuItemHoverBackgroundColor || "transparent"
                : "transparent",
            padding:
              orientation === "horizontal"
                ? `0px ${menuPadding}px`
                : `${menuPadding}px 0px`,
            borderRadius: "4px",
            boxSizing: "border-box",
            width: orientation === "vertical" ? "100%" : "auto",
            height: orientation === "horizontal" ? "100%" : "auto",
            transition: "background-color 0.3s",
            textDecoration: "none",
          }}
        >
          <MenuContent />
        </Link>
      );
    }
  };

  // Tính khoảng cách giữa các mục menu
  const spacingStyle =
    orientation === "horizontal"
      ? { marginRight: `${menuItemSpacing}px` }
      : { marginBottom: `${menuItemSpacing}px` };

  // Xóa khoảng cách cho mục cuối cùng
  const applySpacing = (index: number) => {
    if (orientation === "horizontal") {
      return index !== menuItems.length - 1 ? spacingStyle : {};
    } else {
      return index !== menuItems.length - 1 ? spacingStyle : {};
    }
  };

  // Định nghĩa đúng kiểu cho alignmentClasses
  type Alignment = "left" | "center" | "right";

  const alignmentClasses: {
    horizontal: { [key in Alignment]: string };
    vertical: { [key in Alignment]: string };
  } = {
    horizontal: {
      left: "justify-start",
      center: "justify-center",
      right: "justify-end",
    },
    vertical: {
      left: "items-start",
      center: "items-center",
      right: "items-end",
    },
  };

  // Lấy lớp căn lề hiện tại dựa trên hướng và lựa chọn của người dùng
  const currentAlignmentClass =
    orientation === "horizontal"
      ? alignmentClasses.horizontal[menuAlignment]
      : alignmentClasses.vertical[menuAlignment];

  return (
    <div>
      {/* Desktop Menu */}
      <nav
        className={`flex ${
          orientation === "horizontal" ? "flex-row" : "flex-col"
        } ${currentAlignmentClass} ${isMobile || isTablet ? "hidden" : "flex"}`}
        style={{
          backgroundColor: headerBackgroundColor || "#ffffff",
          padding: "0px", // Remove padding from nav to apply it to menu items
          height: orientation === "horizontal" ? "60px" : "auto", // Đặt chiều cao cố định cho menu ngang
          width: orientation === "vertical" ? "200px" : "auto", // Đặt chiều rộng cố định cho menu dọc
        }}
      >
        {menuItems.map((item, index) => (
          <div
            key={item.id}
            style={applySpacing(index)}
            className={`${orientation === "vertical" ? "w-full" : "h-full"}`}
          >
            {renderMenuItem(item)}
          </div>
        ))}
      </nav>

      {/* Mobile/Tablet Menu Toggle */}
      {(isMobile || isTablet) && (
        <div className="flex items-center justify-end p-4">
          <button
            id="menuToggle"
            className="focus:outline-none"
            aria-label="Toggle Navigation"
            onClick={toggleMobileMenu}
          >
            {isMobileMenuOpen ? (
              <FaTimes className="h-6 w-6 text-gray-700" />
            ) : (
              <FaBars className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </div>
      )}

      {/* Mobile/Tablet Menu */}
      {(isMobile || isTablet) && isMobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobileMenu"
          className="absolute top-16 left-0 w-full shadow-md z-50"
          style={{
            backgroundColor: headerBackgroundColor || "#ffffff",
            padding: `${menuPadding}px`,
          }}
        >
          <nav className="flex flex-col">
            {menuItems.map((item, index) => (
              <div key={item.id} style={applySpacing(index)} className="w-full">
                {renderMenuItem(item)}
              </div>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
};

export default MenuRenderer;
