import React, { useEffect, useState } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import Select from "react-select";
import NextImage from "next/image";
import { WEB_TYPES } from "@/utils/constant";

interface GeneralTabProps {
  projectName: string;
  onProjectNameChange: (value: string) => void;
  projectNameError?: string;
  customSubdomain: string;
  onCustomSubdomainChange: (value: string) => void;
  subdomainError?: string;
  isCheckingSubdomain: boolean;
  subdomainExists: boolean;
  defaultPage: { name: string; value: string };
  onDefaultPageChange: (value: { name: string; value: string }) => void;
  defaultPageOptions: { name: string; value: string }[];
  projectIconUrl?: string;
  setFaviconTemp: React.Dispatch<React.SetStateAction<{ file: File | null }>>;
  webType: string;
  onChangeWebType: (value: string) => void;
}

const GeneralTab: React.FC<GeneralTabProps> = ({
  projectName,
  onProjectNameChange,
  projectNameError,
  customSubdomain,
  onCustomSubdomainChange,
  subdomainError,
  isCheckingSubdomain,
  subdomainExists,
  defaultPage,
  onDefaultPageChange,
  defaultPageOptions,
  projectIconUrl,
  setFaviconTemp,
  webType,
  onChangeWebType,
}) => {
  const [faviconError, setFaviconError] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(
    projectIconUrl || null,
  );

  useEffect(() => {
    if (!defaultPage.name && defaultPageOptions.length > 0) {
      onDefaultPageChange({
        name: defaultPageOptions[0].name,
        value: defaultPageOptions[0].value,
      });
    }
  }, [defaultPage, defaultPageOptions, onDefaultPageChange]);

  const handleFaviconUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Kiểm tra kích thước file
      if (file.size > 256 * 1024) {
        setFaviconError("Kích thước tệp vượt quá 256KB.");
        return;
      }
      // Kiểm tra định dạng file
      if (!file.type.includes("ico") && !file.type.includes("png")) {
        setFaviconError("Chỉ chấp nhận file .ico");
        return;
      }

      // Kiểm tra kích thước ảnh 32x32
      const image = new Image();
      const objectUrl = URL.createObjectURL(file);
      image.onload = () => {
        if (image.width !== 32 || image.height !== 32) {
          setFaviconError("Kích thước ảnh phải là 32x32.");
          URL.revokeObjectURL(objectUrl);
        } else {
          // Ảnh hợp lệ, cập nhật favicon và hiển thị preview
          setFaviconTemp({ file });
          setFaviconPreview(objectUrl);
          setFaviconError(null);
        }
      };
      image.onerror = () => {
        setFaviconError("Tệp không phải là ảnh hợp lệ.");
        URL.revokeObjectURL(objectUrl);
      };
      image.src = objectUrl;
    }
  };

  return (
    <div className="space-y-4 p-6">
      {/* Tên Trang */}

      <div className="mb-4">
        <label htmlFor="webType" className="block text-sm font-medium mb-1">
          {WEB_TYPES.websiteType}
        </label>
        <select
          className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={webType}
          id="webType"
          onChange={(e) => onChangeWebType(e.target.value)}
          required
        >
          <option value="website">{WEB_TYPES.websiteTypes.website}</option>
          <option value="article">{WEB_TYPES.websiteTypes.article}</option>
          <option value="blog">{WEB_TYPES.websiteTypes.blog}</option>
          <option value="profile">{WEB_TYPES.websiteTypes.profile}</option>
        </select>
      </div>

      <div className="mb-4">
        <label htmlFor="projectName" className="block text-sm font-medium mb-1">
          Tên web
        </label>
        <input
          type="text"
          id="projectName"
          className={`w-full p-2 px-4 border ${
            projectNameError ? "border-red-500" : "border-gray-300"
          } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Nhập tên web"
          value={projectName}
          onChange={(e) => onProjectNameChange(e.target.value.slice(0, 25))}
          required
          maxLength={25}
        />
        <div className="flex justify-between mt-1">
          {projectNameError && (
            <p className="text-sm text-red-600 flex items-center">
              <FiAlertCircle className="mr-1" />
              {projectNameError}
            </p>
          )}
          <p
            className={`text-sm ${projectName.length === 25 ? "text-red-600" : "text-gray-500"}`}
          >
            {projectName.length}/25
          </p>
        </div>
      </div>

      {/* Subdomain Tùy Chỉnh */}
      <div className="mb-4">
        <label
          htmlFor="customSubdomain"
          className="block text-sm font-medium mb-1"
        >
          Tên miền phụ
        </label>
        <div className="flex">
          <input
            type="text"
            id="customSubdomain"
            className={`flex-1 p-2 px-4 border ${
              subdomainError ? "border-red-500" : "border-gray-300"
            } rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Nhập tên miền phụ"
            value={customSubdomain}
            onChange={(e) =>
              onCustomSubdomainChange(e.target.value.toLowerCase())
            }
            required
            maxLength={63}
          />
          <span className="inline-flex items-center px-3 py-2 bg-gray-200 text-gray-700 border border-l-0 border-gray-300 rounded-r-md">
            .uyu.vn
          </span>
        </div>
        {isCheckingSubdomain && (
          <p className="mt-1 text-sm text-blue-600 flex items-center">
            Kiểm tra tên miền phụ...
          </p>
        )}
        {subdomainError ? (
          <p className="mt-1 text-sm text-red-600 flex items-center">
            <FiAlertCircle className="mr-1" />
            {subdomainError}
          </p>
        ) : (
          customSubdomain &&
          !isCheckingSubdomain &&
          !subdomainExists && (
            <p className="mt-1 text-sm text-blue-500 flex items-center">
              <FiCheckCircle className="mr-1" />
              Tên miền phụ hợp lệ.
            </p>
          )
        )}
      </div>

      {/* Trang Mặc Định */}
      <div className="mb-4">
        <label htmlFor="defaultPage" className="block text-sm font-medium mb-1">
          Trang mặc định
        </label>
        <Select
          id="defaultPage"
          options={defaultPageOptions.map((option) => ({
            label: option.name,
            value: option.value,
          }))}
          value={{
            label: defaultPage.name,
            value: defaultPage.value,
          }}
          onChange={(selectedOption) => {
            if (selectedOption) {
              onDefaultPageChange({
                name: selectedOption.label,
                value: selectedOption.value,
              });
            }
          }}
          placeholder="-- Chọn Trang --"
          classNamePrefix="react-select"
          menuPlacement="top"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          Biểu tượng trang web (favicon)
        </label>
        <div className="flex items-center space-x-4">
          {faviconPreview && (
            <NextImage
              src={faviconPreview}
              alt="Favicon Preview"
              width={32}
              height={32}
              className="w-8 h-8 border border-gray-300 rounded"
              unoptimized
              onError={() => setFaviconPreview(null)}
            />
          )}
          <input
            type="file"
            accept=".ico"
            onChange={handleFaviconUpload}
            className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-100 hover:file:bg-gray-200"
          />
        </div>
        {faviconError && (
          <p className="text-sm text-red-600 mt-2">{faviconError}</p>
        )}
      </div>
    </div>
  );
};

export default GeneralTab;
