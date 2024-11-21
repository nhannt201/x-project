import React, { useState } from "react";
import { RenderComponentProps } from "@/types/editor";
import { HeaderType } from "@/types/layout";
import Link from "next/link";

const HeaderRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    logoText,
    logoPosition = "left", // Mặc định logo ở bên trái nếu không truyền vào
    menuItems = [], // Menu items mặc định là một mảng trống
    menuAlignment = "left", // Căn trái cho menu mặc định
    hoverEffect = "none", // Không có hiệu ứng hover mặc định
    linkTarget = "_self", // Mở link trong cùng cửa sổ mặc định
    headerBackgroundColor,
    headerTextColor,
    menuTextColor,
    menuFontSize = 16, // Font size mặc định là 16px
    headerShadow = false, // Mặc định không có shadow
    menuFontWeight = "normal", // Font weight mặc định là "normal"
  } = data as HeaderType;

  // Hiệu ứng hover
  const hoverClass =
    hoverEffect === "underline"
      ? "hover:underline"
      : hoverEffect === "background"
        ? "hover:bg-gray-200"
        : hoverEffect === "color"
          ? "hover:text-blue-500"
          : "";

  // Style cho header
  const headerStyle: React.CSSProperties = {
    backgroundColor: headerBackgroundColor || "#000000", // Mặc định nền đen
    color: headerTextColor || "#ffffff", // Mặc định chữ trắng
    boxShadow: headerShadow ? "0 2px 4px rgba(0, 0, 0, 0.1)" : undefined,
    width: "100%",
    height: "100%",
  };

  // Trạng thái menu mobile
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Nội dung logo mặc định nếu trống
  const logoContent = logoText || "Logo";

  // Căn chỉnh logo dựa trên logoPosition
  const logoClass =
    logoPosition === "left"
      ? "justify-start"
      : logoPosition === "center"
        ? "justify-center"
        : "justify-end";

  // Căn chỉnh menu dựa trên menuAlignment
  const menuClass =
    menuAlignment === "left"
      ? "justify-start"
      : menuAlignment === "center"
        ? "justify-center"
        : "justify-end";

  return (
    <header
      style={headerStyle}
      className="w-full h-full flex items-center justify-between"
    >
      <div className="w-full h-full px-4 sm:px-6 lg:px-8">
        {/* Container tổng với flex giữa logo và menu */}
        <div className={`flex items-center justify-between`}>
          {/* Logo, căn chỉnh tùy theo logoPosition */}
          <div className={`flex ${logoClass} flex-1`}>
            <span className="text-xl font-bold">{logoContent}</span>
          </div>

          {/* Menu lớn, căn dọc và theo menuAlignment */}
          <div className={`hidden md:flex flex-1 items-center ${menuClass}`}>
            <nav className="flex space-x-6">
              {menuItems.map((item) => (
                <Link
                  href={item.link}
                  key={item.id}
                  className={`px-3 py-2 rounded-md font-medium ${hoverClass}`}
                  style={{
                    color: menuTextColor || "#ffffff",
                    fontSize: `${menuFontSize}px`,
                    fontWeight: menuFontWeight,
                  }}
                  target={linkTarget}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Nút menu mobile */}
          <div className="md:hidden ml-auto">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {isMenuOpen && (
          <div className="md:hidden">
            <nav className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {menuItems.map((item) => (
                <Link
                  href={item.link}
                  key={item.id}
                  className={`block px-3 py-2 rounded-md font-medium ${hoverClass}`}
                  style={{
                    color: menuTextColor || "#ffffff",
                    fontSize: `${menuFontSize}px`,
                    fontWeight: menuFontWeight,
                  }}
                  target={linkTarget}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default HeaderRenderer;
