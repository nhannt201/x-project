"use client";
import React from "react";
import { FiList } from "react-icons/fi";
import { BiImage } from "react-icons/bi";
import { LuComponent } from "react-icons/lu";
import { CgPexels } from "react-icons/cg";
import Tooltip from "@mui/material/Tooltip";
import { ActiveEditorTab } from "@/types/editor";
import { sendGTMEvent } from "@next/third-parties/google";
import { MdAnimation } from "react-icons/md";
import { useMessageStore } from "@/stores/useMessageStore";

interface FixedIconSidebarProps {
  onToggleTab: (tab: ActiveEditorTab) => void;
  activeTab: ActiveEditorTab;
}

const FixedIconSidebar: React.FC<FixedIconSidebarProps> = ({
  onToggleTab,
  activeTab,
}) => {
  const setMessage = useMessageStore((state) => state.setMessage);

  return (
    <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
      {/* Page List Button */}
      <Tooltip title="Danh sách trang" placement="right">
        <button
          onClick={() => {
            onToggleTab("pageList");
            sendGTMEvent({
              event: "btnSidebarLeft",
              value: `clicked_page_list`,
            });
          }}
          className={`step-page-list p-1.5 rounded ${
            activeTab === "pageList"
              ? "bg-blue-500 text-white"
              : "bg-gray-700 text-white hover:bg-gray-600"
          }`}
          aria-label="Danh sách trang"
        >
          <FiList size={20} />
        </button>
      </Tooltip>

      {/* Components Button */}
      <Tooltip title="Các thành phần" placement="right">
        <button
          onClick={() => {
            onToggleTab("components");
            sendGTMEvent({
              event: "btnSidebarLeft",
              value: `clicked_components`,
            });
          }}
          className={`step-components p-1.5 rounded ${
            activeTab === "components"
              ? "bg-blue-500 text-white"
              : "bg-gray-700 text-white hover:bg-gray-600"
          }`}
          aria-label="Các thành phần"
        >
          <LuComponent size={20} />
        </button>
      </Tooltip>

      <Tooltip title="Kho ảnh miễn phí Pexels" placement="right">
        <button
          onClick={() => {
            onToggleTab("pexels");
            sendGTMEvent({
              event: "btnSidebarLeft",
              value: `clicked_pexels`,
            });
          }}
          className={`step-pexels p-1.5 rounded ${
            activeTab === "pexels"
              ? "bg-blue-500 text-white"
              : "bg-gray-700 text-white hover:bg-gray-600"
          }`}
          aria-label="Kho ảnh miễn phí Pexels"
        >
          <CgPexels size={20} />
        </button>
      </Tooltip>

      <Tooltip title="Đa phương tiện" placement="right">
        <button
          onClick={() => {
            onToggleTab("media");
            sendGTMEvent({
              event: "btnSidebarLeft",
              value: `clicked_media`,
            });
          }}
          className={`step-media p-1.5 rounded ${
            activeTab === "media"
              ? "bg-blue-500 text-white"
              : "bg-gray-700 text-white hover:bg-gray-600"
          }`}
          aria-label="Đa phương tiện"
        >
          <BiImage size={20} />
        </button>
      </Tooltip>

      <Tooltip title="Hoạt ảnh" placement="right">
        <button
          onClick={() => {
            // onToggleTab("media");
            setMessage({
              message:
                "Tính năng hoạt ảnh sẽ sớm ra mắt. Cảm ơn bạn đã tương tác!",
              severity: "info",
              shown: true,
            });
            sendGTMEvent({
              event: "btnSidebarLeft",
              value: `clicked_animation`,
            });
          }}
          className={`p-1.5 rounded bg-gray-700 text-white hover:bg-gray-600`}
          aria-label="Hoạt ảnh"
        >
          <MdAnimation size={20} />
        </button>
      </Tooltip>

      {/* Thêm các icon khác nếu cần */}
    </div>
  );
};

export default FixedIconSidebar;
