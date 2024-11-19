import React, { useState, useMemo } from "react";
import {
  FiFileText,
  FiSquare,
  FiImage,
  FiVideo,
  FiMusic,
} from "react-icons/fi";
import { MdWebAsset } from "react-icons/md";

import { LuShapes } from "react-icons/lu";
import { MdLineWeight } from "react-icons/md";
import { ComponentInitType } from "@/types/layout";
import SearchInput from "@/ui/Shared/SearchInput";

function ListComponent() {
  const [searchQuery, setSearchQuery] = useState("");

  const components: ComponentInitType[] = [
    {
      type: "text",
      name: "Văn bản mới",
      data: {
        content: "Văn bản mới",
      },
      icon: FiFileText,
      width: 3,
      height: 2,
    },
    {
      type: "button",
      name: "Nút bấm",
      data: {
        content: "Nút mới",
      },
      icon: FiSquare,
      width: 3,
      height: 2,
    },
    {
      type: "shape",
      name: "Hình dạng",
      data: {
        backgroundColor: "#000",
      },
      icon: LuShapes,
      width: 3,
      height: 3,
    },
    {
      type: "image",
      name: "Hình ảnh",
      data: {},
      icon: FiImage,
      width: 4,
      height: 3,
    },
    {
      type: "video",
      name: "Đoạn phim",
      data: {},
      icon: FiVideo,
      width: 4,
      height: 10,
    },
    {
      type: "audio",
      name: "Đoạn nhạc",
      data: {},
      icon: FiMusic,
      width: 4,
      height: 3,
    },
    {
      type: "iframe",
      name: "Nhúng",
      data: {},
      icon: MdWebAsset,
      width: 4,
      height: 3,
    },
    // { type: 'checkbox', content: 'Checkbox', icon: <FiCheckSquare />, width: 1, height: 1 },
    // { type: 'radio', content: 'Radio Button', icon: <FiRadio />, width: 1, height: 1 },
    // { type: 'heading', subtype: 'h2', content: 'Heading 2', icon: <FaHeading />, width: 4, height: 2 },
    // { type: 'heading', subtype: 'h3', content: 'Heading 3', icon: <FaHeading />, width: 4, height: 2 },
    // { type: 'list', subtype: 'unordered', content: 'Unordered List', icon: <FiList />, width: 3, height: 2 },
    // { type: 'list', subtype: 'ordered', content: 'Ordered List', icon: <FiList />, width: 3, height: 2 },
    // { type: "table", content: "Bảng", icon: <FaTable />, width: 5, height: 3 },
    // { type: 'map', content: 'Map', icon: <FiMap />, width: 5, height: 3 },
    // { type: 'chart', content: 'Chart', icon: <FiBarChart2 />, width: 5, height: 3 },
    {
      type: "line",
      name: "Đường kẻ",
      data: {},
      icon: MdLineWeight,
      width: 3,
      height: 1,
    },
    // { type: 'code', content: 'Code Block', icon: <FiCode />, width: 5, height: 3 },
    // { type: 'blockquote', content: 'Blockquote', icon: <FiMessageSquare />, width: 4, height: 2 },
    // { type: 'horizontal-rule', content: 'Horizontal Rule', icon: <FiMinus />, width: 5, height: 1 },
    // { type: 'spacer', content: 'Spacer', icon: <FiMinus />, width: 5, height: 1 },
    // { type: 'social-media', content: 'Social Media Icons', icon: <FiShare2 />, width: 4, height: 2 },
    // { type: 'embed', content: 'Embed', icon: <FiCode />, width: 5, height: 3 },
    // { type: 'icon', content: 'Icon', icon: <FiType />, width: 1, height: 1 },
    // Thêm nhiều component khác nếu cần
  ];

  const handleDragStart = (
    event: React.DragEvent<HTMLLIElement>,
    component: ComponentInitType,
  ) => {
    const { type, data, name, height, width } = component;
    event.dataTransfer.setData(
      "componentData",
      JSON.stringify({
        type,
        name,
        data,
        height,
        width,
      }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  const filteredComponents = useMemo(() => {
    return components.filter((comp) =>
      (comp.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-full w-full">
      <SearchInput
        handleSearch={(e) => setSearchQuery(e.target.value)}
        searchQuery={searchQuery}
        placeholder="Tìm kiếm thành phần..."
      />

      {/* Danh sách component với icon */}
      <div
        className="flex-grow overflow-y-auto"
        style={{ height: "calc(100vh - 300px)" }}
      >
        <ul className="space-y-2">
          {filteredComponents.map((comp, index) => {
            const { icon: ComponentIcon, name } = comp;
            return (
              <li
                key={index}
                draggable
                onDragStart={(e) => handleDragStart(e, comp)}
                className="group flex items-center p-2 bg-gray-200 hover:bg-gray-300 rounded cursor-grab transition-colors duration-200 ease-in-out w-full"
              >
                <div className="flex items-center space-x-3 w-full">
                  {/* Hiển thị icon */}
                  <div className="flex items-center justify-center w-6 h-6 text-gray-600 group-hover:text-gray-800 flex-shrink-0">
                    {ComponentIcon && <ComponentIcon />}
                  </div>
                  {/* Nội dung component */}
                  <span
                    className="flex-1 text-sm font-medium text-gray-700 group-hover:text-gray-900 truncate"
                    title={name}
                  >
                    {name}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default ListComponent;
