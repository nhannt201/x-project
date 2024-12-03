import React, { memo, useState } from "react";
import NextLink from "next/link";
import { LinkType } from "@/types/layout";
import { RenderComponentProps } from "@/types/editor";

const LinkRender: React.FC<RenderComponentProps> = ({
  data,
  pageOptions = [],
}) => {
  const {
    label = "Đường liên kết",
    type = "page",
    pageId = "",
    link = "",
    target = "_self",
    fontSize = 16,
    fontWeight = "normal",
    color = "#000000",
    hoverColor = "#000000",
    underline = false,
  } = data as LinkType;

  const [isHovered, setIsHovered] = useState(false);

  const getPath = (): string => {
    if (type === "page" && pageId) {
      const page = pageOptions.find((p) => p.id === pageId);
      return page ? `/${page.path}` : "#";
    } else if (type === "custom" && link) {
      return link;
    }
    return "/";
  };

  const path = getPath();

  return (
    <NextLink
      prefetch
      href={path}
      target={target}
      rel={
        target === "_blank" || !path.startsWith("/")
          ? "noopener noreferrer nofollow"
          : undefined
      }
      className={`transition-colors duration-300 ${
        fontWeight === "normal"
          ? "font-normal"
          : fontWeight === "bold"
            ? "font-bold"
            : fontWeight === "bolder"
              ? "font-extrabold"
              : "font-light"
      }`}
      style={{
        color: isHovered ? hoverColor : color,
        fontSize: `${fontSize}px`,
        textDecoration: underline ? "underline" : "none",
        transition: "color 0.3s ease",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {label}
    </NextLink>
  );
};

export default memo(LinkRender);
