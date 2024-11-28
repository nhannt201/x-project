import React, { useState } from "react";
import { MenuToggleType } from "@/types/layout";
import { IconType } from "react-icons";
import { FaBars, FaTimes, FaHome, FaUser, FaCog } from "react-icons/fa";

interface RenderComponentProps {
  data: MenuToggleType;
}

const iconMap: Record<string, IconType> = {
  FaBars: FaBars,
  FaTimes: FaTimes,
  FaHome: FaHome,
  FaUser: FaUser,
  FaCog: FaCog,
};

const MenuToggleRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const {
    icon,
    iconSize,
    padding,
    borderRadius,
    backgroundColor = "#ffffff",
    hoverBackgroundColor = "#ffffff",
    borderColor = "#ffffff",
    borderThickness,
    hoverBorderColor = "#ffffff",
  } = data as MenuToggleType;

  const [isHovered, setIsHovered] = useState(false);

  const SelectedIcon = iconMap[icon] || FaBars;

  return (
    <button
      className={`flex items-center justify-center w-full h-full transition-colors duration-300 
                 ${borderThickness > 0 ? `border` : ""}`}
      style={{
        backgroundColor: isHovered ? hoverBackgroundColor : backgroundColor,
        borderRadius: `${borderRadius}px`,
        borderWidth: `${borderThickness}px`,
        borderColor:
          isHovered && hoverBorderColor ? hoverBorderColor : borderColor,
        padding: `${padding}px`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Menu Toggle"
    >
      <SelectedIcon size={iconSize} />
    </button>
  );
};

export default MenuToggleRenderer;
