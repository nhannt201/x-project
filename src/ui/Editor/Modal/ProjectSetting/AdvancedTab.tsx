import React from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import DNSInstructions from "./DNSInstructions";

interface AdvancedTabProps {
  customDomain: string;
  onCustomDomainChange: (value: string) => void;
  domainError?: string;
  isCheckingDomain: boolean;
  domainExists: boolean;
  onRestrictAccessChange: (value: boolean) => void;
  restrictAccess: boolean;
  isPublic: boolean;
  onVisibilityChange: (value: boolean) => void;
  showSiteNameInTitle: boolean;
  onShowSiteNameInTitleChange: (value: boolean) => void;
  projectName: string;
  gtmId?: string;
  handleGTMIDChange: (value: string) => void;
}

const AdvancedTab: React.FC<AdvancedTabProps> = ({
  customDomain,
  onCustomDomainChange,
  domainError,
  isCheckingDomain,
  domainExists,
  onRestrictAccessChange,
  restrictAccess,
  isPublic,
  onVisibilityChange,
  showSiteNameInTitle,
  onShowSiteNameInTitleChange,
  projectName,
  gtmId,
  handleGTMIDChange,
}) => {
  return (
    <div className="space-y-4 p-6">
      {/* Checkbox Hiển Thị Tên Công Ty trong Tiêu Đề */}
      <div className="mb-4">
        <label className="inline-flex items-center">
          <input
            type="checkbox"
            checked={showSiteNameInTitle}
            onChange={(e) => onShowSiteNameInTitleChange(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="ml-2 text-sm font-medium text-gray-700">
            Hiển thị tên web trong tiêu đề, ví dụ:{" "}
            <b>Trang chủ | {projectName}</b>
          </span>
        </label>
      </div>

      <div className="mb-4">
        <label className="inline-flex items-center">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => onVisibilityChange(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          <span className="ml-2 text-sm font-medium text-gray-700">
            Cho phép các công cụ tìm kiếm tìm thấy website của bạn
          </span>
        </label>
      </div>
      {/* Checkbox "Chỉ cho phép truy cập qua tên miền tùy chỉnh" */}
      {customDomain && (
        <div className="flex items-center">
          <input
            type="checkbox"
            id="restrictAccess"
            checked={restrictAccess}
            onChange={(e) => onRestrictAccessChange(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label
            htmlFor="restrictAccess"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Chỉ cho phép truy cập qua tên miền tùy chỉnh
          </label>
        </div>
      )}
      {/* Mã theo dõi GA GTM */}
      <div className="mb-4">
        <label htmlFor="gtmId" className="block text-sm font-medium mb-1">
          Mã theo dõi Google Analytics/Google Tag Manager
        </label>
        <input
          type="text"
          id="gtmId"
          className={`w-full p-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Nhập mã theo dõi web, ví dụ GTM-XXX, G-XXX)"
          value={gtmId}
          onChange={(e) => handleGTMIDChange(e.target.value)}
          required
          maxLength={253}
        />
      </div>

      {/* Tên Miền Tùy Chỉnh */}
      <div className="mb-4">
        <label
          htmlFor="customDomain"
          className="block text-sm font-medium mb-1"
        >
          Tên miền tùy chỉnh
        </label>
        <input
          type="text"
          id="customDomain"
          className={`w-full p-2 px-4 border ${
            domainError ? "border-red-500" : "border-gray-300"
          } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Nhập tên miền tùy chỉnh (vd: example.com)"
          value={customDomain}
          onChange={(e) => {
            onCustomDomainChange(e.target.value.toLowerCase());
            if (customDomain.length <= 0) {
              onRestrictAccessChange(false);
            }
          }}
          required
          maxLength={253}
        />
        {isCheckingDomain && (
          <p className="mt-1 text-sm text-blue-600 flex items-center">
            Kiểm tra tên miền...
          </p>
        )}
        {domainError ? (
          <p className="mt-1 text-sm text-red-600 flex items-center">
            <FiAlertCircle className="mr-1" />
            {domainError}
          </p>
        ) : (
          customDomain &&
          !isCheckingDomain &&
          !domainExists && (
            <p className="mt-1 text-sm text-blue-500 flex items-center">
              <FiCheckCircle className="mr-1" />
              Tên miền hợp lệ.
            </p>
          )
        )}
      </div>
      {/* Hướng Dẫn DNS có thể đóng mở với hiệu ứng mượt mà */}
      <DNSInstructions />
    </div>
  );
};

export default AdvancedTab;
