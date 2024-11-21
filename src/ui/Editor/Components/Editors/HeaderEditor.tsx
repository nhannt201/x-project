import React, { useState, useEffect } from "react";
import { EditorComponentProps } from "@/types/editor";
import { HeaderType, MenuItem } from "@/types/layout";
import { v4 as uuidv4 } from "uuid";

const HeaderEditor: React.FC<EditorComponentProps> = ({ data, updateData }) => {
  const {
    logoText,
    logoPosition,
    menuItems,
    menuAlignment,
    hoverEffect,
    linkTarget,
    headerBackgroundColor,
    headerTextColor,
    menuTextColor,
    menuFontSize,
    headerShadow,
    menuFontWeight,
  } = data as HeaderType;

  // State cho menu items
  const [localMenuItems, setLocalMenuItems] = useState<MenuItem[]>(
    menuItems || [],
  );

  // Cập nhật menuItems khi localMenuItems thay đổi
  useEffect(() => {
    updateData({ menuItems: localMenuItems });
  }, [localMenuItems]);

  // Thêm menu item mới
  const addMenuItem = () => {
    setLocalMenuItems([
      ...localMenuItems,
      { id: uuidv4(), label: "Item mới", link: "/" },
    ]);
  };

  // Cập nhật menu item
  const updateMenuItem = (id: string, updatedItem: Partial<MenuItem>) => {
    setLocalMenuItems(
      localMenuItems.map((item) =>
        item.id === id ? { ...item, ...updatedItem } : item,
      ),
    );
  };

  // Xóa menu item
  const removeMenuItem = (id: string) => {
    setLocalMenuItems(localMenuItems.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Nội dung Logo */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nội dung Logo:
        </label>
        <input
          type="text"
          value={logoText || ""}
          onChange={(e) => updateData({ logoText: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          placeholder="Logo"
        />
      </div>

      {/* Vị trí Logo */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Vị trí Logo:
        </label>
        <select
          value={logoPosition || "left"}
          onChange={(e) =>
            updateData({
              logoPosition: e.target.value as "left" | "center" | "right",
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="left">Trái</option>
          <option value="center">Giữa</option>
          <option value="right">Phải</option>
        </select>
      </div>

      {/* Căn chỉnh Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Căn chỉnh Menu:
        </label>
        <select
          value={menuAlignment || "center"}
          onChange={(e) =>
            updateData({
              menuAlignment: e.target.value as "left" | "center" | "right",
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="left">Trái</option>
          <option value="center">Giữa</option>
          <option value="right">Phải</option>
        </select>
      </div>

      {/* Hiệu ứng Hover */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hiệu ứng Hover:
        </label>
        <select
          value={hoverEffect || "underline"}
          onChange={(e) =>
            updateData({
              hoverEffect: e.target.value as
                | "underline"
                | "background"
                | "color"
                | "none",
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="underline">Gạch chân</option>
          <option value="background">Thay đổi nền</option>
          <option value="color">Thay đổi màu chữ</option>
          <option value="none">Không có</option>
        </select>
      </div>

      {/* Mục tiêu liên kết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Mở liên kết trong:
        </label>
        <select
          value={linkTarget || "_self"}
          onChange={(e) =>
            updateData({ linkTarget: e.target.value as "_self" | "_blank" })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="_self">Trang hiện tại</option>
          <option value="_blank">Tab mới</option>
        </select>
      </div>

      {/* Màu nền Header */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu nền Header:
        </label>
        <input
          type="color"
          value={headerBackgroundColor || "#000000"} // Mặc định nền đen
          onChange={(e) =>
            updateData({ headerBackgroundColor: e.target.value })
          }
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu chữ Header */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu chữ Header:
        </label>
        <input
          type="color"
          value={headerTextColor || "#ffffff"} // Mặc định chữ trắng
          onChange={(e) => updateData({ headerTextColor: e.target.value })}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu chữ Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu chữ Menu:
        </label>
        <input
          type="color"
          value={menuTextColor || "#ffffff"} // Mặc định chữ trắng
          onChange={(e) => updateData({ menuTextColor: e.target.value })}
          className="mt-1 block w-full"
        />
      </div>

      {/* Kích thước chữ Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích thước chữ Menu (px):
        </label>
        <input
          type="number"
          value={menuFontSize || 16}
          onChange={(e) =>
            updateData({ menuFontSize: parseInt(e.target.value) })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={8}
        />
      </div>

      {/* Độ đậm nhạt chữ Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ đậm chữ Menu:
        </label>
        <select
          value={menuFontWeight || "normal"}
          onChange={(e) =>
            updateData({
              menuFontWeight: e.target.value as
                | "normal"
                | "bold"
                | "bolder"
                | "lighter"
                | undefined,
            })
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="bolder">Đậm hơn</option>
          <option value="lighter">Nhẹ hơn</option>
        </select>
      </div>

      {/* Hiệu ứng đổ bóng Header */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={headerShadow || false}
          onChange={(e) => updateData({ headerShadow: e.target.checked })}
          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
        />
        <label className="ml-2 block text-sm font-medium text-gray-700">
          Hiệu ứng đổ bóng Header
        </label>
      </div>

      {/* Quản lý Menu Items */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Menu Items:
        </label>
        {localMenuItems.map((item, index) => (
          <div key={item.id} className="mt-2 p-2 border rounded-md">
            <input
              type="text"
              value={item.label}
              onChange={(e) =>
                updateMenuItem(item.id, { label: e.target.value })
              }
              className="block w-full border border-gray-300 rounded-md p-2 mb-2"
              placeholder="Tên menu"
            />
            <input
              type="text"
              value={item.link}
              onChange={(e) =>
                updateMenuItem(item.id, { link: e.target.value })
              }
              className="block w-full border border-gray-300 rounded-md p-2 mb-2"
              placeholder="Liên kết"
            />
            <button
              onClick={() => removeMenuItem(item.id)}
              className="mt-2 text-red-500"
            >
              Xóa Item
            </button>
          </div>
        ))}
        <button onClick={addMenuItem} className="mt-4 text-blue-500">
          Thêm Menu Item
        </button>
      </div>
    </div>
  );
};

export default HeaderEditor;
