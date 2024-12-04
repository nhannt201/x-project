// components/MenuEditor.tsx

import React, { useState, useEffect, useCallback, useRef } from "react";
import { EditorComponentProps } from "@/types/editor";
import { MenuType, MenuItem } from "@/types/layout";
import { v4 as uuidv4 } from "uuid";
import debounce from "lodash/debounce";
import { useCompSectionStore } from "@/stores/useCompSectionStore";
import { convertSectionIdsToOptions } from "@/utils/layoutUtils";

const MenuEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
  pageOptions = [],
}) => {
  const {
    orientation = "horizontal",
    menuItems = [],
    menuTextColor = "#000000",
    menuHoverColor = "#555555",
    menuFontSize = 16,
    menuFontWeight = "normal",
    menuItemSpacing = 4, // Giá trị mặc định
    headerBackgroundColor = "#ffffff", // Giá trị mặc định
    menuAlignment = "left", // Giá trị mặc định
    menuPadding = 10, // Giá trị mặc định (px)
  } = data as MenuType;

  const sectionIds = useCompSectionStore((state) => state.sectionIds);
  const sectionOptions = convertSectionIdsToOptions(sectionIds);

  const [localMenuItems, setLocalMenuItems] = useState<MenuItem[]>(
    menuItems || [],
  );

  // Sử dụng useRef để theo dõi lần render đầu tiên
  const isFirstRender = useRef(true);

  // Định nghĩa debounceUpdate cho các thuộc tính toàn cục
  const debounceUpdate = useCallback(
    debounce((property: keyof MenuType, value: unknown) => {
      updateData({ [property]: value });
    }, 200),
    [updateData],
  );

  // Định nghĩa debouncedUpdateMenuItems cho menuItems
  const debouncedUpdateMenuItems = useCallback(
    debounce((items: MenuItem[]) => {
      updateData({ menuItems: items });
    }, 200),
    [updateData],
  );

  // Dọn dẹp debounce khi component bị unmount
  useEffect(() => {
    return () => {
      debounceUpdate.cancel();
      debouncedUpdateMenuItems.cancel();
    };
  }, [debounceUpdate, debouncedUpdateMenuItems]);

  // Cập nhật menuItems khi localMenuItems thay đổi, nhưng không vào lần render đầu tiên
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // So sánh trước khi cập nhật để tránh cập nhật không cần thiết
    const isEqual =
      menuItems.length === localMenuItems.length &&
      menuItems.every(
        (item, index) =>
          item.id === localMenuItems[index].id &&
          item.label === localMenuItems[index].label &&
          item.type === localMenuItems[index].type &&
          item.pageId === localMenuItems[index].pageId &&
          item.link === localMenuItems[index].link &&
          item.target === localMenuItems[index].target &&
          item.menuItemHoverBackgroundColor ===
            localMenuItems[index].menuItemHoverBackgroundColor &&
          item.sectionId === localMenuItems[index].sectionId, // So sánh sectionId
      );

    if (!isEqual) {
      debouncedUpdateMenuItems(localMenuItems);
    }
  }, [localMenuItems, menuItems, debouncedUpdateMenuItems]);

  // Thêm menu item mới
  const addMenuItem = () => {
    setLocalMenuItems([
      ...localMenuItems,
      {
        id: uuidv4(),
        label: "Menu Item mới",
        type: "page",
        pageId: "",
        target: "_self",
        menuItemHoverBackgroundColor: "#ffffff", // Giá trị mặc định
        sectionId: "", // Giá trị mặc định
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
      {/* Các phần cấu hình toàn cục khác... */}

      {/* Hướng Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Hướng Menu:
        </label>
        <select
          name="orientation"
          value={orientation}
          onChange={(e) =>
            debounceUpdate(
              "orientation",
              e.target.value as "horizontal" | "vertical",
            )
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="horizontal">Nằm ngang</option>
          <option value="vertical">Nằm dọc</option>
        </select>
      </div>

      {/* Màu nền Header */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu nền Header:
        </label>
        <input
          type="color"
          value={headerBackgroundColor || "#ffffff"}
          onChange={(e) =>
            debounceUpdate("headerBackgroundColor", e.target.value)
          }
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
          value={menuTextColor || "#000000"}
          onChange={(e) => debounceUpdate("menuTextColor", e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Màu hover Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu hover chữ Menu:
        </label>
        <input
          type="color"
          value={menuHoverColor || "#555555"}
          onChange={(e) => debounceUpdate("menuHoverColor", e.target.value)}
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
            debounceUpdate("menuFontSize", parseInt(e.target.value) || 16)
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
            debounceUpdate(
              "menuFontWeight",
              e.target.value as "normal" | "bold" | "bolder" | "lighter",
            )
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="normal">Bình thường</option>
          <option value="bold">Đậm</option>
          <option value="bolder">Đậm hơn</option>
          <option value="lighter">Nhẹ hơn</option>
        </select>
      </div>

      {/* Khoảng Cách Giữa Các Mục Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Khoảng Cách Giữa Các Mục Menu (px):
        </label>
        <input
          type="number"
          value={menuItemSpacing}
          onChange={(e) =>
            debounceUpdate("menuItemSpacing", parseInt(e.target.value) || 0)
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          step={1}
        />
      </div>

      {/* Căn Lề Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Căn Lề Menu:
        </label>
        <select
          value={menuAlignment}
          onChange={(e) =>
            debounceUpdate(
              "menuAlignment",
              e.target.value as "left" | "center" | "right",
            )
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="left">Trái</option>
          <option value="center">Trung tâm</option>
          <option value="right">Phải</option>
        </select>
      </div>

      {/* Padding Menu */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Padding Menu (px):
        </label>
        <input
          type="number"
          value={menuPadding}
          onChange={(e) =>
            debounceUpdate("menuPadding", parseInt(e.target.value) || 0)
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
          step={1}
        />
      </div>

      {/* Quản lý Menu Items */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Danh sách Menu:
        </label>
        {localMenuItems.map((item) => (
          <div key={item.id} className="mt-2 p-4 border rounded-md">
            {/* Tên menu */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Tên Menu:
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

            {/* Chọn loại liên kết: Trang, Section hoặc Đường dẫn tùy chỉnh */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Liên kết đến:
              </label>
              <select
                value={item.type}
                onChange={(e) => {
                  const selectedType = e.target.value as
                    | "page"
                    | "custom"
                    | "section";
                  if (selectedType === "page") {
                    updateMenuItem(item.id, {
                      type: "page",
                      pageId: "",
                      link: undefined,
                      sectionId: "", // Reset sectionId khi chuyển đổi loại
                    });
                  } else if (selectedType === "section") {
                    updateMenuItem(item.id, {
                      type: "section",
                      pageId: "",
                      link: undefined,
                      sectionId: "", // Reset sectionId khi chuyển đổi loại
                    });
                  } else {
                    updateMenuItem(item.id, {
                      type: "custom",
                      link: "",
                      pageId: undefined,
                      sectionId: undefined, // Xóa sectionId khi chuyển đổi loại
                    });
                  }
                }}
                className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              >
                <option value="page">Chọn trang từ danh sách</option>
                <option value="section">Chọn khu vực từ danh sách</option>
                <option value="custom">Đường dẫn tùy chỉnh</option>
              </select>
            </div>

            {/* Nếu chọn trang, hiển thị dropdown chọn trang và khu vực */}
            {(item.type === "page" || item.type === "section") && (
              <>
                {/* Chọn trang nếu type là "page" */}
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

                {/* Chọn khu vực */}
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Chọn khu vực:
                  </label>
                  <select
                    value={item.sectionId || ""}
                    onChange={(e) =>
                      updateMenuItem(item.id, {
                        sectionId: e.target.value,
                      })
                    }
                    className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                  >
                    <option value="">-- Chọn khu vực --</option>
                    {sectionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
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
                      sectionId: undefined, // Xóa sectionId khi chọn custom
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

            {/* Màu nền khi hover mục menu */}
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Màu nền khi hover vào Menu:
              </label>
              <input
                type="color"
                value={item.menuItemHoverBackgroundColor || "#ffffff"}
                onChange={(e) =>
                  updateMenuItem(item.id, {
                    menuItemHoverBackgroundColor: e.target.value,
                  })
                }
                className="mt-1 block w-full"
              />
            </div>

            {/* Nút Xóa */}
            <button
              onClick={() => removeMenuItem(item.id)}
              className="mt-2 text-red-500"
            >
              Xóa Menu Item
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

export default MenuEditor;
