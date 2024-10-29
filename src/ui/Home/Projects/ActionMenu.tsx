// ActionMenu.tsx
import { useState, useRef, useEffect } from "react";
import { FaEllipsisV } from "react-icons/fa";

interface ActionMenuProps {
  onDelete: () => void;
  isGridView: boolean;
}

const ActionMenu: React.FC<ActionMenuProps> = ({ onDelete, isGridView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={toggleMenu}
        className="text-gray-600 hover:text-gray-800 focus:outline-none"
      >
        <FaEllipsisV />
      </button>
      {isOpen &&
        (isGridView ? (
          // Popup overlay khi ở chế độ lưới
          <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-300 rounded-md shadow-lg z-30">
            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                // Thêm hành động chỉnh sửa hoặc xem chi tiết
                // Ví dụ: chuyển hướng tới trang chỉnh sửa
                // router.push(`/projects/${projectId}/edit`);
                setIsOpen(false);
              }}
            >
              Chỉnh sửa
            </button>
            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                onDelete();
                setIsOpen(false);
              }}
            >
              Xóa
            </button>
          </div>
        ) : (
          // Dropdown menu khi ở chế độ danh sách
          <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-300 rounded-md shadow-lg z-30">
            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                // Thêm hành động chỉnh sửa hoặc xem chi tiết
                setIsOpen(false);
              }}
            >
              Chỉnh sửa
            </button>
            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                onDelete();
                setIsOpen(false);
              }}
            >
              Xóa
            </button>
          </div>
        ))}
    </div>
  );
};

export default ActionMenu;
