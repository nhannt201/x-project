import React from "react";
import {
  MarginsPage,
  MarginsConfig,
  GridsConfig,
  GridPage,
  PageSettings,
} from "@/types/settings";
import { MAX_LAYOUT_HEIGHT, MIN_LAYOUT_HEIGHT } from "@/utils/constant";
import { getFontClass, LIST_FONTS } from "@/utils/fontUltils";

interface AdvancedSettingsProps {
  settings: PageSettings;
  setSettings: (v: Partial<PageSettings>) => void;
}

const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
  settings,
  setSettings,
}) => {
  // Hàm xử lý thay đổi chiều cao
  const handleHeightChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    device: "Desktop" | "Tablet" | "Mobile",
  ) => {
    let value = parseInt(e.target.value, 10);

    if (isNaN(value)) {
      value = MIN_LAYOUT_HEIGHT;
    } else {
      if (value > MAX_LAYOUT_HEIGHT) value = MAX_LAYOUT_HEIGHT;
      if (value < MIN_LAYOUT_HEIGHT) value = MIN_LAYOUT_HEIGHT;
    }

    switch (device) {
      case "Desktop":
        setSettings({ heightDesktop: value });
        break;
      case "Tablet":
        setSettings({ heightTablet: value });
        break;
      case "Mobile":
        setSettings({ heightMobile: value });
        break;
      default:
        break;
    }
  };

  // Hàm xử lý khi input mất focus để đảm bảo giá trị nằm trong giới hạn
  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement>,
    device: "Desktop" | "Tablet" | "Mobile",
  ) => {
    let value = parseInt(e.target.value, 10);

    if (isNaN(value)) {
      value = MIN_LAYOUT_HEIGHT;
    } else {
      if (value > MAX_LAYOUT_HEIGHT) value = MAX_LAYOUT_HEIGHT;
      if (value < MIN_LAYOUT_HEIGHT) value = MIN_LAYOUT_HEIGHT;
    }

    switch (device) {
      case "Desktop":
        setSettings({ heightDesktop: value });
        break;
      case "Tablet":
        setSettings({ heightTablet: value });
        break;
      case "Mobile":
        setSettings({ heightMobile: value });
        break;
      default:
        break;
    }
  };

  // Hàm xử lý thay đổi margin
  const handleMarginChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    device: "Desktop" | "Tablet" | "Mobile",
    side: "top" | "right" | "bottom" | "left",
  ) => {
    const value = parseInt(e.target.value, 10) || 0;
    const deviceType = device.toLowerCase() as keyof MarginsConfig;
    const oldDeviceMargins = settings.margins[deviceType] as MarginsPage;
    setSettings({
      margins: {
        ...settings.margins,
        [deviceType]: {
          ...oldDeviceMargins,
          [side]: value,
        },
      },
    });
  };

  // Hàm xử lý thay đổi số cột và số hàng
  const handleGridChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    device: "Desktop" | "Tablet" | "Mobile",
    type: "cols" | "rows",
  ) => {
    const value = parseInt(e.target.value, 10) || 1;
    const deviceType = device.toLowerCase() as keyof GridsConfig;
    const oldDeviceGrids = settings.grids[deviceType] as GridPage;
    setSettings({
      grids: {
        ...settings.grids,
        [deviceType]: {
          ...oldDeviceGrids,
          [type]: value,
        },
      },
    });
  };

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-6">
        {/* Ẩn SEO */}
        <div className="space-y-2">
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={settings.hideSEO ?? false}
              onChange={(e) => setSettings({ hideSEO: e.target.checked })}
              className="form-checkbox h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">
              Ẩn trang này với các công cụ tìm kiếm
            </span>
          </label>
        </div>

        {/* Phông Chữ */}
        <div className="space-y-2">
          <label htmlFor="pageFont" className="block text-gray-700 font-medium">
            Phông Chữ:
          </label>
          <select
            id="pageFont"
            value={settings.font || ""}
            onChange={(e) => setSettings({ font: e.target.value })}
            className="mt-1 w-full px-4 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="" className="font-sans">
              Mặc định
            </option>
            {LIST_FONTS.map((font) => (
              <option
                key={font.value}
                value={font.value}
                className={`${getFontClass(font.value)}`}
              >
                {font.label}
              </option>
            ))}
          </select>
        </div>

        {/* Màu Bố Cục */}
        <div className="space-y-2">
          <label
            htmlFor="layoutColor"
            className="block text-gray-700 font-medium"
          >
            Màu Bố Cục:
          </label>
          <input
            type="color"
            id="layoutColor"
            value={settings.backgroundColor || "#ffffff"}
            onChange={(e) => setSettings({ backgroundColor: e.target.value })}
            className="mt-1 w-16 h-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Chiều Cao Bố Cục Theo Thiết Bị */}
        <div className="space-y-4">
          <span className="block text-gray-700 font-medium">
            Chiều Cao Bố Cục Theo Thiết Bị (px):
          </span>

          {/* Desktop */}
          <div className="space-y-2">
            <label
              htmlFor="layoutHeightDesktop"
              className="block text-gray-600"
            >
              Máy tính để bàn:
            </label>
            <input
              type="number"
              id="layoutHeightDesktop"
              value={settings.heightDesktop}
              onChange={(e) => handleHeightChange(e, "Desktop")}
              onBlur={(e) => handleBlur(e, "Desktop")}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={MIN_LAYOUT_HEIGHT}
              max={MAX_LAYOUT_HEIGHT}
              placeholder={`Nhập chiều cao Desktop (${MIN_LAYOUT_HEIGHT}-${MAX_LAYOUT_HEIGHT})`}
            />
          </div>

          {/* Tablet */}
          <div className="space-y-2">
            <label htmlFor="layoutHeightTablet" className="block text-gray-600">
              Máy tính bảng:
            </label>
            <input
              type="number"
              id="layoutHeightTablet"
              value={settings.heightTablet}
              onChange={(e) => handleHeightChange(e, "Tablet")}
              onBlur={(e) => handleBlur(e, "Tablet")}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={MIN_LAYOUT_HEIGHT}
              max={MAX_LAYOUT_HEIGHT}
              placeholder={`Nhập chiều cao Tablet (${MIN_LAYOUT_HEIGHT}-${MAX_LAYOUT_HEIGHT})`}
            />
          </div>

          {/* Mobile */}
          <div className="space-y-2">
            <label htmlFor="layoutHeightMobile" className="block text-gray-600">
              Điện thoại di động:
            </label>
            <input
              type="number"
              id="layoutHeightMobile"
              value={settings.heightMobile}
              onChange={(e) => handleHeightChange(e, "Mobile")}
              onBlur={(e) => handleBlur(e, "Mobile")}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={MIN_LAYOUT_HEIGHT}
              max={MAX_LAYOUT_HEIGHT}
              placeholder={`Nhập chiều cao Mobile (${MIN_LAYOUT_HEIGHT}-${MAX_LAYOUT_HEIGHT})`}
            />
          </div>
        </div>

        {/* Cài Đặt Số Cột và Số Hàng Theo Thiết Bị */}
        <div className="space-y-4">
          <span className="block text-gray-700 font-medium">
            Cài Đặt Số Cột và Số Hàng Theo Thiết Bị:
          </span>

          <span className=" text-gray-500 text-sm">
            Tính năng này chỉ để đo lường khi bạn chỉnh sửa trang.
          </span>

          {/* Desktop Grid */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Máy tính để bàn:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Số Cột */}
              <div>
                <label htmlFor="desktopColumns" className="block text-gray-500">
                  Số Cột:
                </label>
                <input
                  type="number"
                  id="desktopColumns"
                  value={settings.grids.desktop.cols}
                  onChange={(e) => handleGridChange(e, "Desktop", "cols")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
              {/* Số Hàng */}
              <div>
                <label htmlFor="desktopRows" className="block text-gray-500">
                  Số Hàng:
                </label>
                <input
                  type="number"
                  id="desktopRows"
                  value={settings.grids.desktop.rows}
                  onChange={(e) => handleGridChange(e, "Desktop", "rows")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
            </div>
          </div>

          {/* Tablet Grid */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Máy tính bảng:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Số Cột */}
              <div>
                <label htmlFor="tabletColumns" className="block text-gray-500">
                  Số Cột:
                </label>
                <input
                  type="number"
                  id="tabletColumns"
                  value={settings.grids.tablet.cols}
                  onChange={(e) => handleGridChange(e, "Tablet", "cols")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
              {/* Số Hàng */}
              <div>
                <label htmlFor="tabletRows" className="block text-gray-500">
                  Số Hàng:
                </label>
                <input
                  type="number"
                  id="tabletRows"
                  value={settings.grids.tablet.rows}
                  onChange={(e) => handleGridChange(e, "Tablet", "rows")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
            </div>
          </div>

          {/* Mobile Grid */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Điện thoại di động:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Số Cột */}
              <div>
                <label htmlFor="mobileColumns" className="block text-gray-500">
                  Số Cột:
                </label>
                <input
                  type="number"
                  id="mobileColumns"
                  value={settings.grids.mobile.cols}
                  onChange={(e) => handleGridChange(e, "Mobile", "cols")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
              {/* Số Hàng */}
              <div>
                <label htmlFor="mobileRows" className="block text-gray-500">
                  Số Hàng:
                </label>
                <input
                  type="number"
                  id="mobileRows"
                  value={settings.grids.mobile.rows}
                  onChange={(e) => handleGridChange(e, "Mobile", "rows")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={1}
                  placeholder="1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Cài Đặt Căn Lề Trang Theo Thiết Bị */}
        <div className="space-y-4">
          <span className="block text-gray-700 font-medium">
            Cài Đặt Căn Lề Trang Theo Thiết Bị (px):
          </span>

          <span className=" text-gray-500 text-sm">
            Tính năng này chỉ để đo lường khi bạn chỉnh sửa trang.
          </span>

          {/* Desktop Margins */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Máy tính để bàn:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Trên */}
              <div>
                <label
                  htmlFor="desktopMarginTop"
                  className="block text-gray-500"
                >
                  Trên:
                </label>
                <input
                  type="number"
                  id="desktopMarginTop"
                  value={settings.margins.desktop.top}
                  onChange={(e) => handleMarginChange(e, "Desktop", "top")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Phải */}
              <div>
                <label
                  htmlFor="desktopMarginRight"
                  className="block text-gray-500"
                >
                  Phải:
                </label>
                <input
                  type="number"
                  id="desktopMarginRight"
                  value={settings.margins.desktop.right}
                  onChange={(e) => handleMarginChange(e, "Desktop", "right")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Dưới */}
              <div>
                <label
                  htmlFor="desktopMarginBottom"
                  className="block text-gray-500"
                >
                  Dưới:
                </label>
                <input
                  type="number"
                  id="desktopMarginBottom"
                  value={settings.margins.desktop.bottom}
                  onChange={(e) => handleMarginChange(e, "Desktop", "bottom")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Trái */}
              <div>
                <label
                  htmlFor="desktopMarginLeft"
                  className="block text-gray-500"
                >
                  Trái:
                </label>
                <input
                  type="number"
                  id="desktopMarginLeft"
                  value={settings.margins.desktop.left}
                  onChange={(e) => handleMarginChange(e, "Desktop", "left")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Tablet Margins */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Máy tính bảng:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Trên */}
              <div>
                <label
                  htmlFor="tabletMarginTop"
                  className="block text-gray-500"
                >
                  Trên:
                </label>
                <input
                  type="number"
                  id="tabletMarginTop"
                  value={settings.margins.tablet.top}
                  onChange={(e) => handleMarginChange(e, "Tablet", "top")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Phải */}
              <div>
                <label
                  htmlFor="tabletMarginRight"
                  className="block text-gray-500"
                >
                  Phải:
                </label>
                <input
                  type="number"
                  id="tabletMarginRight"
                  value={settings.margins.tablet.right}
                  onChange={(e) => handleMarginChange(e, "Tablet", "right")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Dưới */}
              <div>
                <label
                  htmlFor="tabletMarginBottom"
                  className="block text-gray-500"
                >
                  Dưới:
                </label>
                <input
                  type="number"
                  id="tabletMarginBottom"
                  value={settings.margins.tablet.bottom}
                  onChange={(e) => handleMarginChange(e, "Tablet", "bottom")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Trái */}
              <div>
                <label
                  htmlFor="tabletMarginLeft"
                  className="block text-gray-500"
                >
                  Trái:
                </label>
                <input
                  type="number"
                  id="tabletMarginLeft"
                  value={settings.margins.tablet.left}
                  onChange={(e) => handleMarginChange(e, "Tablet", "left")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* Mobile Margins */}
          <div className="space-y-2">
            <h4 className="text-gray-600 font-semibold">Điện thoại di động:</h4>
            <div className="grid grid-cols-2 gap-4">
              {/* Trên */}
              <div>
                <label
                  htmlFor="mobileMarginTop"
                  className="block text-gray-500"
                >
                  Trên:
                </label>
                <input
                  type="number"
                  id="mobileMarginTop"
                  value={settings.margins.mobile.top}
                  onChange={(e) => handleMarginChange(e, "Mobile", "top")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Phải */}
              <div>
                <label
                  htmlFor="mobileMarginRight"
                  className="block text-gray-500"
                >
                  Phải:
                </label>
                <input
                  type="number"
                  id="mobileMarginRight"
                  value={settings.margins.mobile.right}
                  onChange={(e) => handleMarginChange(e, "Mobile", "right")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Dưới */}
              <div>
                <label
                  htmlFor="mobileMarginBottom"
                  className="block text-gray-500"
                >
                  Dưới:
                </label>
                <input
                  type="number"
                  id="mobileMarginBottom"
                  value={settings.margins.mobile.bottom}
                  onChange={(e) => handleMarginChange(e, "Mobile", "bottom")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
              {/* Trái */}
              <div>
                <label
                  htmlFor="mobileMarginLeft"
                  className="block text-gray-500"
                >
                  Trái:
                </label>
                <input
                  type="number"
                  id="mobileMarginLeft"
                  value={settings.margins.mobile.left}
                  onChange={(e) => handleMarginChange(e, "Mobile", "left")}
                  className="mt-1 w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                  placeholder="0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSettings;
