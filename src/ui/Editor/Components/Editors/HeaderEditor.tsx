import React, { useState, useEffect, useCallback } from "react";
import { EditorComponentProps } from "@/types/editor";
import { HeaderType, MenuItem } from "@/types/layout";
import { v4 as uuidv4 } from "uuid";
import debounce from "lodash/debounce";

const HeaderEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
  pageOptions = [],
}) => {
  const {
    logoText = "Logo",
    logoColor = "#ffffff",
    menuItems = [],
    headerBackgroundColor = "#111827",
    menuTextColor = "#d1d5db",
    menuHoverColor = "#ffffff",
    menuFontSize = 16,
    menuFontWeight = "normal",
  } = data as HeaderType;

  const [localMenuItems, setLocalMenuItems] = useState<MenuItem[]>(
    menuItems || [],
  );

  // Cập nhật menuItems khi localMenuItems thay đổi
  useEffect(() => {
    updateData({ menuItems: localMenuItems });
  }, [localMenuItems]);

  const debounceUpdate = useCallback(
    debounce((property: keyof HeaderType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
    };
  }, [debounceUpdate]);

  // Thêm menu item mới
  const addMenuItem = () => {
    setLocalMenuItems([
      ...localMenuItems,
      {
        id: uuidv4(),
        label: "Item mới",
        type: "page",
        pageId: "",
        target: "_self",
      },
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
          Nội dung logo:
        </label>
        <input
          type="text"
          value={logoText || ""}
          onChange={(e) => updateData({ logoText: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          placeholder="Logo"
        />
      </div>

      {/* Màu logo */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu logo:
        </label>
        <input
          type="color"
          value={logoColor || "#000000"} // Mặc định nền đen
          onChange={(e) => debounceUpdate("logoColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu nền Header */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu nền:
        </label>
        <input
          type="color"
          value={headerBackgroundColor || "#000000"} // Mặc định nền đen
          onChange={(e) =>
            debounceUpdate("headerBackgroundColor", e.target.value)
          }
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu chữ Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu chữ menu:
        </label>
        <input
          type="color"
          value={menuTextColor || "#ffffff"} // Mặc định chữ trắng
          onChange={(e) => debounceUpdate("menuTextColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu hover Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu hover chữ menu:
        </label>
        <input
          type="color"
          value={menuHoverColor || "#ffffff"} // Mặc định chữ trắng
          onChange={(e) => debounceUpdate("menuHoverColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Kích thước chữ Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kích thước chữ menu (px):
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

      {/* Quản lý Menu Items */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh sách menu:
        </label>
        {localMenuItems.map((item) => (
          <div key={item.id} className="mt-2 p-4 border rounded-md">
            {/* Tên menu */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Tên menu:
              </label>
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  updateMenuItem(item.id, { label: e.target.value })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                placeholder="Tên menu"
              />
            </div>

            {/* Chọn loại liên kết: Trang hoặc Đường dẫn tùy chỉnh */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Liên kết đến:
              </label>
              <select
                value={item.type}
                onChange={(e) => {
                  const selectedType = e.target.value as "page" | "custom";
                  if (selectedType === "page") {
                    updateMenuItem(item.id, {
                      type: "page",
                      pageId: "",
                      link: undefined,
                    });
                  } else {
                    updateMenuItem(item.id, {
                      type: "custom",
                      link: "",
                      pageId: undefined,
                    });
                  }
                }}
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              >
                <option value="page">Chọn trang từ danh sách</option>
                <option value="custom">Đường dẫn tùy chỉnh</option>
              </select>
            </div>

            {/* Nếu chọn trang, hiển thị dropdown chọn trang */}
            {item.type === "page" && (
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Chọn trang:
                </label>
                <select
                  value={item.pageId}
                  onChange={(e) =>
                    updateMenuItem(item.id, {
                      pageId: e.target.value,
                      link: undefined,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                >
                  <option value="">-- Chọn trang --</option>
                  {pageOptions.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Nếu chọn đường dẫn tùy chỉnh, hiển thị input để nhập link */}
            {item.type === "custom" && (
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Đường dẫn:
                </label>
                <input
                  type="text"
                  value={item.link || ""}
                  onChange={(e) =>
                    updateMenuItem(item.id, {
                      link: e.target.value,
                      pageId: undefined,
                    })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                  placeholder="https://example.com"
                />
              </div>
            )}

            {/* Chọn cách mở liên kết */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Mở liên kết trong:
              </label>
              <select
                value={item.target || "_self"}
                onChange={(e) =>
                  updateMenuItem(item.id, {
                    target: e.target.value as "_self" | "_blank",
                  })
                }
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              >
                <option value="_self">Trang hiện tại</option>
                <option value="_blank">Tab mới</option>
              </select>
            </div>

            {/* Nút Xóa */}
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
