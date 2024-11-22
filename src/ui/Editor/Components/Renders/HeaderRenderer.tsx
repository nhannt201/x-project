import React, { useEffect, useRef, useState } from "react";
import { HeaderType, MenuItem } from "@/types/layout";
import Link from "next/link";
import { RenderComponentProps } from "@/types/editor";
import { FaBars } from "react-icons/fa";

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
    const { type, link, pageId } = item;
    if (type === "page") {
      const page = pageOptions.find((p) => p.id === pageId);
      if (page) {
        return `/${page.path}`;
      } else {
        return "#";
      }
    } else if (link) {
      return link;
    } else {
      return "/";
    }
  };

  return (
    <header
      style={{
        backgroundColor: headerBackgroundColor ?? "#000000",
      }}
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div id="logo" className="flex items-center">
          <a
            href="#"
            className={`text-2xl font-bold`}
            style={{ color: logoColor }}
          >
            {logoText}
          </a>
        </div>

        {isMobile || isTablet ? (
          <button
            id="menuToggle"
            className="focus:outline-none"
            aria-label="Toggle Navigation"
            onClick={toggleMobileMenu}
          >
            <FaBars className="w-6 h-6" style={{ color: menuTextColor }} />
          </button>
        ) : (
          <nav id="nav" className="flex space-x-8 items-center">
            {menuItems.map((item) => {
              const link = isPreview ? "#" : getPath(item);
              const key = `desk-${item.id}`;
              return (
                <Link
                  onClick={() => {
                    if (isPreview) {
                      alert(
                        `Link này sẽ mở trang [${getPath(item)}] sau khi xuất bản.`,
                      );
                    }
                  }}
                  key={key}
                  href={link}
                  target={isPreview ? "_self" : item.target}
                  ref={link.startsWith("/") ? "" : "noopener noreferrer"}
                  className={
                    menuFontWeight ? fontWeightMapping[menuFontWeight] : ""
                  }
                  style={{
                    color: hoverKey === key ? menuHoverColor : menuTextColor,
                    fontSize: menuFontSize,
                  }}
                  onMouseEnter={() => setHoverKey(key)}
                  onMouseLeave={() => setHoverKey(key)}
                >
                  {item.label}
                </Link>
              );
            })}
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
            {menuItems.map((item) => {
              const link = isPreview ? "#" : getPath(item);
              const key = `mobile-${item.id}`;
              return (
                <Link
                  onClick={() => {
                    if (isPreview) {
                      alert(
                        `Link này sẽ mở trang [${getPath(item)}] sau khi xuất bản.`,
                      );
                    }
                  }}
                  key={key}
                  href={link}
                  target={isPreview ? "_self" : item.target}
                  ref={link.startsWith("/") ? "" : "noopener noreferrer"}
                  className={
                    menuFontWeight ? fontWeightMapping[menuFontWeight] : ""
                  }
                  style={{
                    color: hoverKey === key ? menuHoverColor : menuTextColor,
                    fontSize: menuFontSize,
                  }}
                  onMouseEnter={() => setHoverKey(key)}
                  onMouseLeave={() => setHoverKey(key)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

export default HeaderRenderer;
