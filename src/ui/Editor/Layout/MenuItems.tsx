import ContextMenu from "@/ui/Editor/Layout/ContextMenu";
import React from "react";
import { ContextMenuState } from "@/types/editor";
import { ComponentType } from "@/types/layout";

interface MenuItemsProps {
  contextMenu: ContextMenuState;
  handleCloseContextMenu: () => void;
  handleEdit: () => void;
  bringToFront: () => void;
  sendBackward: () => void;
  handleCopy: () => void;
  handleGroup: () => void;
  handleReuseGroup: () => void;
  handleReuseSingleGroup: () => void;
  handleUngroup: () => void;
  copiedComponent: boolean;
  handlePaste: () => void;
  backgroundContextMenu: {
    mouseX: number;
    mouseY: number;
  } | null;
  actionHistory: ComponentType[][];
  handleDelete: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  redoHistory: ComponentType[][];
  isMultiSelect: boolean;
  isMultiCopied: boolean;
  isGroupItems: boolean;
}

export default function MenuItems({
  contextMenu,
  handleCloseContextMenu,
  handleEdit,
  bringToFront,
  sendBackward,
  handleCopy,
  handlePaste,
  handleGroup,
  handleReuseGroup,
  handleUngroup,
  backgroundContextMenu,
  actionHistory,
  handleDelete,
  handleUndo,
  handleRedo,
  redoHistory,
  isMultiSelect,
  copiedComponent,
  isMultiCopied,
  isGroupItems,
  handleReuseSingleGroup,
}: MenuItemsProps) {
  return (
    <>
      {/* Component Context Menu */}
      {contextMenu && (
        <ContextMenu
          mouseX={contextMenu.mouseX}
          mouseY={contextMenu.mouseY}
          onClose={handleCloseContextMenu}
        >
          <ul className="bg-white shadow-md rounded-md overflow-hidden">
            {isGroupItems && !isMultiSelect && (
              <>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleUngroup}
                >
                  Tách các thành phần đã nhóm
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleReuseSingleGroup}
                >
                  Tái sử dụng nhóm này
                </li>
              </>
            )}

            {isMultiSelect ? (
              <>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleGroup}
                >
                  Nhóm các thành phần đã chọn
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleReuseGroup}
                >
                  Nhóm và tái sử dụng các thành phần đã chọn
                </li>
              </>
            ) : (
              <>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleEdit}
                >
                  Chỉnh sửa (Nhấp đôi)
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={bringToFront}
                >
                  Đưa lên trên cùng
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={sendBackward}
                >
                  Đưa xuống dưới cùng
                </li>
              </>
            )}

            <li
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={handleCopy}
            >
              {isMultiSelect
                ? "Sao chép các thành phần đã chọn (Ctrl+C)"
                : "Sao chép (Ctrl+C)"}
            </li>
            <li
              className={`px-4 py-2 ${
                !copiedComponent
                  ? "text-gray-400 cursor-not-allowed"
                  : "hover:bg-gray-100 cursor-pointer"
              }`}
              onClick={copiedComponent ? handlePaste : undefined}
            >
              {isMultiCopied
                ? "Dán các thành phần đã sao chép (Ctrl+V)"
                : "Dán (Ctrl+V)"}
            </li>
            <li
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={handleDelete}
            >
              {isMultiSelect ? "Xóa các thành phần đã chọn (Del)" : "Xóa (Del)"}
            </li>
          </ul>
        </ContextMenu>
      )}

      {/* Background Context Menu */}
      {backgroundContextMenu && (
        <ContextMenu
          mouseX={backgroundContextMenu.mouseX}
          mouseY={backgroundContextMenu.mouseY}
          onClose={handleCloseContextMenu}
        >
          <ul className="bg-white shadow-md rounded-md overflow-hidden">
            <li
              className={`px-4 py-2 ${
                actionHistory.length === 0
                  ? "text-gray-400 cursor-not-allowed"
                  : "hover:bg-gray-100 cursor-pointer"
              }`}
              onClick={actionHistory.length > 0 ? handleUndo : undefined}
            >
              Hoàn tác (Ctrl+Z)
            </li>
            <li
              className={`px-4 py-2 ${
                redoHistory.length === 0
                  ? "text-gray-400 cursor-not-allowed"
                  : "hover:bg-gray-100 cursor-pointer"
              }`}
              onClick={redoHistory.length > 0 ? handleRedo : undefined}
            >
              Hoàn lại (Ctrl+Y)
            </li>
            <li
              className={`px-4 py-2 ${
                !copiedComponent
                  ? "text-gray-400 cursor-not-allowed"
                  : "hover:bg-gray-100 cursor-pointer"
              }`}
              onClick={copiedComponent ? handlePaste : undefined}
            >
              {isMultiCopied
                ? "Dán các thành phần đã sao chép (Ctrl+V)"
                : "Dán (Ctrl+V)"}
            </li>
          </ul>
        </ContextMenu>
      )}
    </>
  );
}
