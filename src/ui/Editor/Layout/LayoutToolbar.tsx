import React, { useEffect, useState } from "react";
import {
  FaCog,
  FaExpand,
  FaRedo,
  FaUndo,
  FaSearchPlus,
  FaSearchMinus,
  FaDesktop,
  FaMobileAlt,
  FaSync,
  FaTabletAlt,
} from "react-icons/fa";
import { TbZoomReset } from "react-icons/tb";

import Tooltip from "@mui/material/Tooltip";
import { ViewType } from "@/types/editor";
import Link from "next/link";
import { FiExternalLink } from "react-icons/fi";

interface LayoutToolbarProps {
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onFit: () => void;
  onOpenSettings: () => void;
  onChangeViewType: (viewType: ViewType) => void;
  onSyncClick: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeView: ViewType;
  isPreview: boolean;
  currentDomain: string;
  currentPath: string;
}

const LayoutToolbar: React.FC<LayoutToolbarProps> = ({
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onFit,
  onReset,
  onOpenSettings,
  onChangeViewType,
  onSyncClick,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  activeView,
  isPreview = false,
  currentDomain,
  currentPath,
}) => {
  const [openConfirm, setOpenConfirm] = useState(false);

  // Hàm mở hộp thoại xác nhận
  const handleSyncClick = () => {
    setOpenConfirm(true);
  };

  // Hàm xác nhận đồng bộ
  const handleConfirmSync = () => {
    setOpenConfirm(false);
    onSyncClick();
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isPreview) return;
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "+":
          case "=":
            onZoomIn();
            event.preventDefault();
            break;
          case "-":
            onZoomOut();
            event.preventDefault();
            break;
          case "0":
            onReset();
            event.preventDefault();
            break;
          case "f":
            if (activeView !== "desktop") return;

            onFit();
            event.preventDefault();
            break;
          case "z":
            if (canUndo) {
              // Kiểm tra khả năng Undo trước khi thực hiện
              onUndo();
              event.preventDefault();
            }
            break;
          case "y":
            if (canRedo) {
              // Kiểm tra khả năng Redo trước khi thực hiện
              onRedo();
              event.preventDefault();
            }
            break;
          default:
            break;
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isPreview) return;

      if (event.ctrlKey || event.metaKey) {
        if (event.deltaY < 0) {
          onZoomIn();
        } else if (event.deltaY > 0) {
          onZoomOut();
        }
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [
    onZoomIn,
    onZoomOut,
    onReset,
    onFit,
    onOpenSettings,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    isPreview,
    activeView,
  ]);

  const getDeviceClass = (device: string) =>
    `p-1.5 ${
      activeView === device ? "bg-blue-500" : "bg-gray-600"
    } text-white rounded ${
      activeView === device ? "hover:bg-blue-600" : "hover:bg-gray-500"
    } transition-colors duration-200 flex items-center`;

  // Helper function to conditionally wrap button with a span
  const TooltipButton = ({
    title,
    children,
    disabled,
    ...props
  }: {
    title: string;
    children: React.ReactNode;
    disabled?: boolean;
    [key: string]: unknown;
  }) => {
    if (disabled) {
      return (
        <Tooltip title={title} placement="left" disableInteractive>
          <span className="inline-block">
            <button disabled {...props}>
              {children}
            </button>
          </span>
        </Tooltip>
      );
    }

    return (
      <Tooltip title={title} placement="left" disableInteractive>
        <button {...props}>{children}</button>
      </Tooltip>
    );
  };

  return (
    <div className="fixed right-0 flex flex-col items-center bg-gray-800 p-2 w-12 h-screen shadow-lg z-10">
      {/* Toolbar Buttons Section */}
      <div className="flex flex-col space-y-3 items-center">
        {!isPreview && (
          <>
            <span className="text-white text-center text-xs">
              {Math.round(zoomLevel * 100)}%
            </span>

            {/* Zoom Out Button */}
            <TooltipButton
              title="Thu nhỏ (Ctrl/Cmd + - hoặc cuộn xuống)"
              onClick={onZoomOut}
              className="p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Thu nhỏ"
            >
              <FaSearchMinus size={16} />
            </TooltipButton>

            {/* Zoom In Button */}
            <TooltipButton
              title="Phóng to (Ctrl/Cmd + + hoặc cuộn lên)"
              onClick={onZoomIn}
              className="p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Phóng to"
            >
              <FaSearchPlus size={16} />
            </TooltipButton>

            {/* Fit to Page Button */}
            <TooltipButton
              title="Vừa trang (Ctrl/Cmd + F)"
              onClick={onFit}
              className={`p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center ${
                activeView === "desktop"
                  ? "bg-gray-600 hover:bg-gray-500"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              aria-label="Vừa trang"
              disabled={activeView !== "desktop"}
            >
              <FaExpand size={16} />
            </TooltipButton>

            {/* Reset Button */}
            <TooltipButton
              title="Đặt lại (Ctrl/Cmd + 0)"
              onClick={onReset}
              className="p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Đặt lại"
            >
              <TbZoomReset size={16} />
            </TooltipButton>

            {/* Divider */}
            <div className="w-full h-px bg-gray-700 my-2"></div>
          </>
        )}

        {/* View Mode Buttons */}
        <Tooltip title="Chế độ Desktop" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("desktop")}
            className={getDeviceClass("desktop")}
            aria-label="Desktop View"
          >
            <FaDesktop size={16} />
          </button>
        </Tooltip>

        <Tooltip title="Chế độ Tablet" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("tablet")}
            className={getDeviceClass("tablet")}
            aria-label="Tablet View"
          >
            <FaTabletAlt size={16} />
          </button>
        </Tooltip>

        <Tooltip title="Chế độ Mobile" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("mobile")}
            className={getDeviceClass("mobile")}
            aria-label="Mobile View"
          >
            <FaMobileAlt size={16} />
          </button>
        </Tooltip>

        {!isPreview && (
          <>
            <TooltipButton
              title="Đồng bộ dữ liệu từ desktop qua tablet, mobile"
              onClick={handleSyncClick}
              className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
              aria-label="Sync Data"
            >
              <FaSync size={16} className="animate-spin-slow" />
            </TooltipButton>
            <div className="w-full h-px bg-gray-700 my-2"></div>
            <TooltipButton
              title={
                canUndo
                  ? "Hoàn tác (Ctrl/Cmd + Z)"
                  : "Không còn thao tác để hoàn tác"
              }
              onClick={onUndo}
              disabled={!canUndo}
              className={`p-1.5 text-white rounded transition-colors duration-200 flex items-center ${
                canUndo
                  ? "bg-gray-600 hover:bg-gray-500"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              aria-label="Hoàn tác"
            >
              <FaUndo size={16} />
            </TooltipButton>
            <TooltipButton
              title={
                canRedo
                  ? "Làm lại (Ctrl/Cmd + Y)"
                  : "Không còn thao tác để làm lại"
              }
              onClick={onRedo}
              disabled={!canRedo}
              className={`p-1.5 text-white rounded transition-colors duration-200 flex items-center ${
                canRedo
                  ? "bg-gray-600 hover:bg-gray-500"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              aria-label="Làm lại"
            >
              <FaRedo size={16} />
            </TooltipButton>
          </>
        )}
      </div>

      <div className="w-full h-px bg-gray-700 my-2"></div>

      {isPreview ? (
        <Tooltip
          title="Mở trang trong tab mới"
          placement="left"
          disableInteractive
        >
          <Link
            href={currentDomain + currentPath}
            target={"_blank"}
            rel="noopener noreferrer"
            className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
            aria-label={currentDomain + currentPath}
          >
            <FiExternalLink size={16} />
          </Link>
        </Tooltip>
      ) : (
        <Tooltip title="Cài đặt trang" placement="left" disableInteractive>
          <button
            onClick={onOpenSettings}
            className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
            aria-label="Settings"
          >
            <FaCog size={16} />
          </button>
        </Tooltip>
      )}

      {/* Confirmation Modal */}
      {openConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-60">
          <div className="bg-white rounded-lg shadow-lg w-80">
            <div className="px-6 py-4">
              <h2 className="text-lg font-semibold mb-2">Xác nhận đồng bộ</h2>
              <p className="text-gray-700">
                Hành động này sẽ ghi đè dữ liệu từ desktop qua tablet và mobile.
                Bạn có chắc chắn muốn thực hiện chứ?
              </p>
            </div>
            <div className="px-6 py-4 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setOpenConfirm(false);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors duration-200"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmSync}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayoutToolbar;
