import React, { useEffect } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import Select from "react-select";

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
}) => {
  // Đảm bảo luôn có một giá trị được chọn
  useEffect(() => {
    if (!defaultPage.name && defaultPageOptions.length > 0) {
      onDefaultPageChange({
        name: defaultPageOptions[0].name,
        value: defaultPageOptions[0].value,
      });
    }
  }, [defaultPage, defaultPageOptions, onDefaultPageChange]);

  return (
    <div className="space-y-4 p-6">
      {/* Tên Trang */}
      <div className="mb-4">
        <label htmlFor="projectName" className="block text-sm font-medium mb-1">
          Tên Trang
        </label>
        <input
          type="text"
          id="projectName"
          className={`w-full p-2 px-4 border ${
            projectNameError ? "border-red-500" : "border-gray-300"
          } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Nhập tên trang"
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
            <p className="mt-1 text-sm text-green-600 flex items-center">
              <FiCheckCircle className="mr-1" />
              Tên miền phụ hợp lệ.
            </p>
          )
        )}
      </div>

      {/* Trang Mặc Định */}
      <div className="mb-4">
        <label htmlFor="defaultPage" className="block text-sm font-medium mb-1">
          Trang Mặc Định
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
    </div>
  );
};

export default GeneralTab;
