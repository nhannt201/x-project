import React, { FC, useCallback, useEffect, useRef, useState } from "react";
import {
  FiSave,
  FiEye,
  FiSettings,
  FiEdit,
  FiArrowLeft,
  FiGlobe,
  FiFileText,
  FiCheck,
  FiX,
  FiSend,
} from "react-icons/fi";

import { Project } from "@/types/project";
import ProjectSettingsModal from "./Modal/ProjectSettingsModal";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { publishProjectAction } from "@/app/actions/projectActions";
import { publishPageAction } from "@/app/actions/pageActions";
import Tooltip from "@mui/material/Tooltip"; // Import Tooltip từ MUI

interface HeaderProps {
  showPreview: boolean;
  handlePreview: () => void;
  handleEdit: () => void;
  handleSave: () => void;
  pageName: string;
  projectData: Project;
  setIsSettingsOpen: (bool: boolean) => void;
  isSettingsOpen: boolean;
  setShowMessage: (props: {
    shown?: boolean;
    shownBackdrop?: boolean;
    message?: string;
    severity?: "success" | "info" | "warning" | "error";
  }) => void;
}

const Header: FC<HeaderProps> = ({
  showPreview,
  handlePreview,
  handleEdit,
  handleSave,
  pageName,
  projectData,
  setIsSettingsOpen,
  isSettingsOpen,
  setShowMessage,
}) => {
  const router = useRouter();
  const { pageId, projectId } = useParams<{
    pageId: string;
    projectId: string;
  }>();

  // State để quản lý menu popover mở nào và anchor element
  const [openMenu, setOpenMenu] = useState<"web" | "page" | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  // Refs để quản lý timeout khi đóng menu
  const closeMenuTimeout = useRef<NodeJS.Timeout | null>(null);

  const toggleSettings = () => {
    setIsSettingsOpen(!isSettingsOpen);
  };

  // Định nghĩa pageListOptions và defaultPage
  const pageListOptions = projectData.page_layouts.map((page) => ({
    value: page.documentId,
    name: page.config.title,
  }));
  const defaultPage = {
    name: projectData.default_page?.config.title ?? "",
    value: projectData.default_page?.documentId ?? "",
  };

  const currentPage = projectData.page_layouts.find(
    (page) => page.documentId === pageId,
  );
  const isPublishedPage = Boolean(currentPage?.is_published);

  const isPublishedWeb = projectData.is_published;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        if (showPreview || isSettingsOpen) return;

        switch (event.key) {
          case "s":
            handleSave();
            event.preventDefault();
            break;
          default:
            break;
        }
      }
    },
    [handleSave, showPreview, isSettingsOpen],
  );

  useEffect(() => {
    if (showPreview) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown, showPreview]);

  const handleMenuItemClick = async (action: string) => {
    if (openMenu) {
      try {
        setShowMessage({ shownBackdrop: true });

        const publishAction = async (
          id: string,
          publish: boolean,
          type: "web" | "page",
        ) => {
          if (type === "web") {
            await publishProjectAction(id, publish);
            setShowMessage({
              shown: true,
              shownBackdrop: false,
              message: publish ? "Đã xuất bản web!" : "Đã hủy xuất bản web!",
              severity: "success",
            });
          } else if (type === "page") {
            await publishPageAction(id, projectId, publish);
            setShowMessage({
              shown: true,
              shownBackdrop: false,
              message: publish
                ? "Đã xuất bản trang mới nhất!"
                : "Đã hủy xuất bản trang!",
              severity: "success",
            });
          }
        };

        if (openMenu === "web") {
          await publishAction(projectId, action === "publish", "web");
        } else if (openMenu === "page") {
          await publishAction(pageId, action === "publish", "page");
        }

        router.refresh();
      } catch (error) {
        console.error("Error performing action:", error);
        setShowMessage({
          shown: true,
          shownBackdrop: false,
          message:
            "Không thể thực hiện yêu cầu của bạn vào lúc này. Vui lòng thử lại sau!",
          severity: "error",
        });
      } finally {
        handleMenuClose();
      }
    }
  };

  // Hàm mở menu khi di chuột vào
  const handleMenuOpen = (menu: "web" | "page") => () => {
    // Nếu có timeout đang chờ đóng menu, hủy bỏ nó
    if (closeMenuTimeout.current) {
      clearTimeout(closeMenuTimeout.current);
      closeMenuTimeout.current = null;
    }
    setOpenMenu(menu);
  };

  // Hàm đóng menu với timeout
  const handleMenuClose = () => {
    // Thiết lập timeout để đóng menu sau 200ms
    closeMenuTimeout.current = setTimeout(() => {
      setOpenMenu(null);
      setAnchorEl(null);
      closeMenuTimeout.current = null;
    }, 200); // 200ms delay
  };

  // Thêm useEffect để đóng menu khi nhấp ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (anchorEl && !anchorEl.contains(event.target as Node) && openMenu) {
        handleMenuClose();
      }
    };

    if (openMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenu, anchorEl]);

  return (
    <>
      <header className="flex justify-between items-center bg-gray-900 text-white px-3 py-2 relative">
        {/* Nút quay về trang chủ và tiêu đề */}
        <div className="flex items-center space-x-2">
          <Link
            href="/projects"
            prefetch
            className="flex items-center space-x-2"
          >
            <Tooltip title="Quay về danh sách web">
              <FiArrowLeft className="text-lg" />
            </Tooltip>
          </Link>
          <Image
            src="/images/logo.png"
            alt="Logo UYU"
            width={50}
            height={32}
            className="object-contain"
          />
        </div>

        {/* Tên trang hiện tại không thay đổi màu */}
        <div className="flex-1 text-center px-3 truncate max-w-[50%]">
          <span className="text-md font-medium" title={pageName}>
            {pageName}
          </span>
        </div>

        {/* Các nút nằm bên phải */}
        <div className="flex items-center space-x-2 relative">
          <div
            className={`flex items-center space-x-2 ${
              showPreview && "invisible"
            }`}
          >
            {/* Cài đặt dự án */}
            <Tooltip title="Cài đặt web" placement="bottom">
              <button
                onClick={toggleSettings}
                className={`w-7 h-7 rounded ${
                  isSettingsOpen
                    ? "bg-blue-500 text-white"
                    : "bg-gray-700 text-white hover:bg-gray-600"
                } flex items-center justify-center`}
                aria-label="Cài đặt dự án web"
              >
                <FiSettings size={16} />
              </button>
            </Tooltip>

            {/* Nút Xuất bản/Hủy xuất bản Web */}
            <div
              className="relative"
              onMouseEnter={handleMenuOpen("web")}
              onMouseLeave={handleMenuClose}
            >
              {/* Bỏ Tooltip ở đây */}
              <button
                className={`w-7 h-7 rounded flex items-center justify-center ${
                  isPublishedWeb
                    ? "bg-gray-700 text-white hover:bg-gray-600"
                    : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                }`}
                aria-label={
                  isPublishedWeb ? "Hủy xuất bản web" : "Xuất bản web"
                }
              >
                <FiGlobe
                  size={16}
                  className={isPublishedWeb ? "text-white" : "text-gray-700"}
                />
              </button>

              {/* Popover Menu cho Web */}
              {openMenu === "web" && (
                <div
                  className="absolute top-full right-0 mt-1 w-48 bg-gray-800 text-white rounded shadow-lg z-50 transition ease-out duration-200"
                  onMouseEnter={() => {
                    // Khi chuột vào menu, hủy bỏ timeout đóng menu
                    if (closeMenuTimeout.current) {
                      clearTimeout(closeMenuTimeout.current);
                      closeMenuTimeout.current = null;
                    }
                  }}
                  onMouseLeave={handleMenuClose}
                >
                  <ul className="py-1">
                    {isPublishedWeb ? (
                      <li>
                        <button
                          onClick={() => handleMenuItemClick("unpublish")}
                          className={`flex items-center w-full text-left px-4 py-2 hover:bg-red-600 text-sm whitespace-nowrap`}
                        >
                          <FiX className="mr-2" />
                          Hủy xuất bản web
                        </button>
                      </li>
                    ) : (
                      <li>
                        <button
                          onClick={() => handleMenuItemClick("publish")}
                          disabled={isPublishedWeb}
                          className={`flex items-center w-full text-left px-4 py-2 hover:bg-blue-600 text-sm whitespace-nowrap`}
                        >
                          <FiCheck className="mr-2" />
                          Xuất bản web
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            <div className="w-px h-6 bg-gray-500 mx-2"></div>

            {/* Nút Xuất bản/Hủy xuất bản Trang */}
            {isPublishedWeb && (
              <div
                className="relative"
                onMouseEnter={handleMenuOpen("page")}
                onMouseLeave={handleMenuClose}
              >
                {/* Bỏ Tooltip ở đây */}
                <button
                  className={`w-7 h-7 rounded flex items-center justify-center ${
                    isPublishedPage
                      ? "bg-gray-700 text-white hover:bg-gray-600"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                  }`}
                  aria-label={
                    isPublishedPage ? "Hủy xuất bản trang" : "Xuất bản trang"
                  }
                >
                  <FiFileText
                    size={16}
                    className={isPublishedPage ? "text-white" : "text-gray-700"}
                  />
                </button>

                {/* Popover Menu cho Page */}
                {openMenu === "page" && (
                  <div
                    className="absolute top-full right-0 mt-1 w-48 bg-gray-800 text-white rounded shadow-lg z-50 transition ease-out duration-200"
                    onMouseEnter={() => {
                      // Khi chuột vào menu, hủy bỏ timeout đóng menu
                      if (closeMenuTimeout.current) {
                        clearTimeout(closeMenuTimeout.current);
                        closeMenuTimeout.current = null;
                      }
                    }}
                    onMouseLeave={handleMenuClose}
                  >
                    <ul className="py-1">
                      {!isPublishedPage && (
                        <li>
                          <button
                            onClick={() => handleMenuItemClick("publish")}
                            className={`flex items-center w-full text-left px-4 py-2 hover:bg-blue-600 text-sm whitespace-nowrap`}
                          >
                            <FiSend className="mr-2" />
                            Xuất bản trang mới
                          </button>
                        </li>
                      )}
                      <li>
                        <button
                          onClick={() => handleMenuItemClick("unpublish")}
                          className={`flex items-center w-full text-left px-4 py-2 hover:bg-red-600 text-sm whitespace-nowrap `}
                        >
                          <FiX className="mr-2" />
                          Hủy xuất bản trang
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Nút Lưu */}
            <Tooltip title="Lưu (Ctrl/Cmd + S)" placement="bottom">
              <button
                onClick={handleSave}
                className="w-7 h-7 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center"
                aria-label="Lưu"
              >
                <FiSave size={16} />
              </button>
            </Tooltip>
          </div>

          {/* Nút Xem trước / Chỉnh sửa */}
          <div className="relative">
            {showPreview ? (
              <Tooltip title="Chỉnh sửa" placement="bottom">
                <button
                  onClick={handleEdit}
                  className="w-7 h-7 rounded bg-gray-200 text-gray-800 hover:bg-gray-300 transition duration-300 flex items-center justify-center"
                  aria-label="Chỉnh sửa"
                >
                  <FiEdit size={16} />
                </button>
              </Tooltip>
            ) : (
              <Tooltip title="Xem trước" placement="bottom">
                <button
                  onClick={handlePreview}
                  className="w-7 h-7 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center"
                  aria-label="Xem trước"
                >
                  <FiEye size={16} />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </header>

      {/* Popup cài đặt dự án */}
      {isSettingsOpen && (
        <ProjectSettingsModal
          onClose={toggleSettings}
          initialSettings={{
            projectName: projectData.name ?? "",
            customSubdomain: projectData.subdomain,
            customDomain: projectData.domain || "",
            defaultPage,
            pageListOptions,
          }}
        />
      )}
    </>
  );
};

export default Header;
