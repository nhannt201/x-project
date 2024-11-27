import React from "react";
import { PageSettings } from "@/types/settings";
import {
  LIST_FONTS,
  MAX_LAYOUT_HEIGHT,
  MIN_LAYOUT_HEIGHT,
} from "@/utils/constant";

interface AdvancedSettingsProps {
  settings: PageSettings;
  setSettings: (v: Partial<PageSettings>) => void;
}

const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
  settings,
  setSettings,
}) => {
  // Định nghĩa giá trị tối thiểu và tối đa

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

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-6">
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
                className={`font-${font.value}`}
              >
                {font.label}
              </option>
            ))}
          </select>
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
              Desktop:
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
              Tablet:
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
              Mobile:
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
      </div>
    </div>
  );
};

export default AdvancedSettings;
