// AdvancedSettings.tsx
import React from "react";
import { PageSettings } from "@/types/settings";
import { LIST_FONTS } from "@/utils/constant";

interface AdvancedSettingsProps {
  settings: PageSettings;
  setSettings: React.Dispatch<React.SetStateAction<PageSettings>>;
}

const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
  settings,
  setSettings,
}) => {
  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-6">
        {/* Phông Chữ */}
        <div className="space-y-2">
          <label htmlFor="pageFont" className="block text-gray-700 font-medium">
            Phông Chữ:
          </label>
          <select
            id="pageFont"
            value={settings.font || ""}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                font: e.target.value,
              }))
            }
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

        {/* Chiều Cao Bố Cục */}
        <div className="space-y-2">
          <label
            htmlFor="layoutHeight"
            className="block text-gray-700 font-medium"
          >
            Chiều Cao Bố Cục (px):
          </label>
          <input
            type="number"
            id="layoutHeight"
            value={settings.height}
            onChange={(e) => {
              let value = parseInt(e.target.value, 10);
              if (!isNaN(value)) {
                if (value > 5000) {
                  value = 5000;
                }

                if (value < 0) {
                  value = 0;
                }

                setSettings((prev) => ({
                  ...prev,
                  height: value,
                }));
              }
            }}
            className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="0"
            max="5000"
          />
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
            value={settings.backgroundColor}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                backgroundColor: e.target.value,
              }))
            }
            className="mt-1 w-16 h-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default AdvancedSettings;
