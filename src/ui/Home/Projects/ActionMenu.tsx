"use client";

import { useState, useEffect, useRef } from "react";
import { FaChevronDown, FaEdit, FaTrash } from "react-icons/fa";
import { sendGTMEvent } from "@next/third-parties/google";

interface ActionMenuProps {
  onDelete: () => void;
  onEdit: () => void;
}

const ActionMenu: React.FC<ActionMenuProps> = ({ onDelete, onEdit }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setIsMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        className="p-2 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none"
        onClick={() => {
          setIsMenuOpen(!isMenuOpen);
          sendGTMEvent({
            event: "btnOpenActionMenu",
            value: `clicked_open_project_action_menu`,
          });
        }}
        aria-haspopup="true"
        aria-expanded={isMenuOpen}
      >
        <FaChevronDown />
      </button>
      {isMenuOpen && (
        <div
          className="
            absolute
            right-0
            mt-2
            w-40
            sm:w-48
            md:w-56
            bg-white
            border
            border-gray-300
            rounded-md
            shadow-lg
            z-20
            overflow-hidden
            focus:outline-none
          "
        >
          <button
            className="flex items-center px-4 py-2 hover:bg-gray-100 w-full text-left"
            onClick={() => {
              onEdit();
              setIsMenuOpen(false);
              sendGTMEvent({
                event: "btnOpenActionMenu",
                value: `clicked_open_project_action_edit`,
              });
            }}
          >
            <FaEdit className="mr-2 text-gray-950" /> Chỉnh sửa
          </button>
          <button
            className="flex items-center px-4 py-2 hover:bg-gray-100 w-full text-left text-red-600"
            onClick={() => {
              onDelete();
              setIsMenuOpen(false);
              sendGTMEvent({
                event: "btnOpenActionMenu",
                value: `clicked_open_project_action_delete`,
              });
            }}
          >
            <FaTrash className="mr-2 text-red-600" /> Xóa
          </button>
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
