"use client";

import {
  updateProjectAction,
  checkSubdomainAction,
  checkDomainAction,
} from "@/app/actions/projectActions";
import { useParams } from "next/navigation";
import React, { FC, useState, useEffect, useRef, useCallback } from "react";
import { FiCheckCircle, FiAlertCircle, FiChevronRight } from "react-icons/fi";
import debounce from "lodash.debounce";
import { useRouter } from "next/navigation";

// Chuỗi ngôn ngữ được giữ trong cùng file
const strings = {
  projectSettings: "Cài Đặt Dự Án",
  close: "Đóng",
  projectName: "Tên trang web",
  enterProjectName: "Nhập tên trang web",
  projectNameTooLong: "Tên trang web không được vượt quá 25 ký tự.",
  projectNameRequired: "Tên trang web không được để trống.",
  customSubdomain: "Tên miền phụ",
  enterCustomSubdomain: "Nhập tên miền phụ",
  customDomain: "Tên miền tùy chỉnh",
  enterCustomDomain: "Nhập tên miền tùy chỉnh (ví dụ: example.com)",
  defaultPage: "Trang mặc định",
  dnsInstructions: "Hướng Dẫn Cài Đặt DNS",
  saveChanges: "Lưu Thay Đổi",
  cancel: "Hủy Bỏ",
  validatingSubdomain: "Đang kiểm tra tên miền phụ...",
  validatingDomain: "Đang kiểm tra tên miền...",
  subdomainInvalid:
    "Tên miền phụ không hợp lệ. Chỉ cho phép chữ thường, số và dấu gạch ngang mà không có dấu chấm.",
  subdomainTooShort: "Tên miền phụ phải có ít nhất 5 ký tự.",
  subdomainTooLong: "Tên miền phụ không được vượt quá 63 ký tự.",
  subdomainExists: "Tên miền phụ đã tồn tại. Vui lòng chọn subdomain khác.",
  subdomainValid: "Tên miền phụ hợp lệ.",
  domainInvalid:
    "Tên miền không hợp lệ. Vui lòng nhập tên miền gốc mà không có subdomain và không nằm trong danh sách bị cấm.",
  domainTooShort: "Tên miền phải có ít nhất 3 ký tự.",
  domainTooLong: "Tên miền không được vượt quá 253 ký tự.",
  domainExists: "Tên miền đã tồn tại. Vui lòng chọn tên miền khác.",
  domainValid: "Tên miền hợp lệ.",
  dnsGuide: "Các bước cài đặt DNS:",
  dnsStep1:
    "Đăng nhập vào tài khoản quản lý DNS của bạn tại nhà cung cấp tên miền (ví dụ: GoDaddy, Namecheap, Cloudflare, v.v.).",
  dnsStep2: "Đi tới phần quản lý DNS cho tên miền bạn muốn kết nối.",
  dnsStep3: "Thêm một bản ghi CNAME mới:",
  dnsStep3a: "Tên: @ hoặc tên subdomain bạn đã nhập.",
  dnsStep3b: "Loại: CNAME",
  dnsStep3c: "Giá trị: uyu.vn",
  dnsStep3d: "TTL: Mặc định hoặc 1 giờ.",
  dnsStep4:
    "Lưu các thay đổi và chờ khoảng từ 5 phút đến 48 giờ để các thay đổi DNS được cập nhật toàn cầu.",
  dnsStep5:
    "Kiểm tra kết nối tên miền của bạn trong trang cài đặt của dự án này để xác nhận rằng tên miền đã được kết nối thành công.",
  dnsNote:
    "Lưu ý: Các bước cụ thể có thể khác nhau tùy thuộc vào nhà cung cấp dịch vụ tên miền của bạn. Nếu gặp khó khăn, vui lòng tham khảo tài liệu hỗ trợ của nhà cung cấp hoặc liên hệ với bộ phận hỗ trợ kỹ thuật của chúng tôi.",
  errorCheckingSubdomain: "Đã xảy ra lỗi khi kiểm tra subdomain.",
  errorCheckingDomain: "Đã xảy ra lỗi khi kiểm tra tên miền.",
};

interface ProjectSettingsModalProps {
  onClose: () => void;
  initialSettings?: {
    projectName: string;
    customSubdomain: string;
    customDomain: string;
    defaultPage: { name: string; value: string };
    pageListOptions: { name: string; value: string }[];
  };
}

const disallowedDomains: string[] = [
  ".tk",
  ".ml",
  ".ga",
  ".cf",
  ".gq",
  ".cc",
  ".cu.cc",
  ".co.nf",
  ".com.co",
  ".com.nf",
  ".com.af",
  ".org.co",
  ".org.nf",
  ".net.co",
  ".net.nf",
  ".eu.org",
  ".uk.to",
  ".rocks",
  ".site",
  ".xyz",
  ".top",
  ".club",
  ".online",
  ".space",
  ".store",
  ".fun",
  ".vip",
  ".work",
  ".win",
  ".icu",
];

interface State {
  projectName: string;
  customSubdomain: string;
  customDomain: string;
  defaultPage: { name: string; value: string };
  errors: {
    projectName?: string;
    subdomain: string;
    domain: string;
  };
  isCheckingSubdomain: boolean;
  subdomainExists: boolean;
  isCheckingDomain: boolean;
  domainExists: boolean;
}

const ProjectSettingsModal: FC<ProjectSettingsModalProps> = ({
  onClose,
  initialSettings,
}) => {
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState<"chung" | "nangcao">("chung");
  const [state, setState] = useState<State>({
    projectName: initialSettings?.projectName || "",
    customSubdomain: initialSettings?.customSubdomain || "",
    customDomain: initialSettings?.customDomain || "",
    defaultPage: initialSettings?.defaultPage || {
      name: "Không có",
      value: "",
    },
    errors: { subdomain: "", domain: "", projectName: "" },
    isCheckingSubdomain: false,
    subdomainExists: false,
    isCheckingDomain: false,
    domainExists: false,
  });
  const {
    projectName,
    customSubdomain,
    customDomain,
    defaultPage,
    errors,
    isCheckingSubdomain,
    subdomainExists,
    isCheckingDomain,
    domainExists,
  } = state;
  const router = useRouter();
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const setField = useCallback((field: keyof State, value: any) => {
    setState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const validateSubdomain = (value: string): boolean => {
    // Kiểm tra độ dài
    if (value.length < 5 || value.length > 63) {
      return false;
    }
    // Kiểm tra định dạng
    const regex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    return regex.test(value);
  };

  const validateDomain = (value: string): boolean => {
    // Kiểm tra độ dài
    if (value.length < 3 || value.length > 253) {
      return false;
    }
    // Kiểm tra định dạng
    const regex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
    const isValidFormat = regex.test(value);
    const isAllowed = !disallowedDomains.some((disallowed) =>
      value.endsWith(disallowed),
    );
    return isValidFormat && isAllowed;
  };

  const debouncedCheckSubdomain = useRef(
    debounce(async (value: string) => {
      if (value && validateSubdomain(value)) {
        setField("isCheckingSubdomain", true);
        try {
          const response = await checkSubdomainAction(value);
          setField("subdomainExists", response.exists);
          if (response.exists) {
            setField("errors", {
              ...state.errors,
              subdomain: strings.subdomainExists,
            });
          } else {
            setField("errors", {
              ...state.errors,
              subdomain: "",
            });
          }
        } catch {
          setField("errors", {
            ...state.errors,
            subdomain: strings.errorCheckingSubdomain,
          });
        } finally {
          setField("isCheckingSubdomain", false);
        }
      } else {
        setField("subdomainExists", false);
        setField("errors", {
          ...state.errors,
          subdomain: "",
        });
      }
    }, 500),
  ).current;

  const debouncedCheckDomain = useRef(
    debounce(async (value: string) => {
      if (value && validateDomain(value)) {
        setField("isCheckingDomain", true);
        try {
          const response = await checkDomainAction(value);
          setField("domainExists", response.exists);
          if (response.exists) {
            setField("errors", {
              ...state.errors,
              domain: strings.domainExists,
            });
          } else {
            setField("errors", {
              ...state.errors,
              domain: "",
            });
          }
        } catch {
          setField("errors", {
            ...state.errors,
            domain: strings.errorCheckingDomain,
          });
        } finally {
          setField("isCheckingDomain", false);
        }
      } else {
        setField("domainExists", false);
        setField("errors", {
          ...state.errors,
          domain: "",
        });
      }
    }, 500),
  ).current;

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setField("customSubdomain", value);
    setField("subdomainExists", false);

    if (!value) {
      setField("errors", {
        ...state.errors,
        subdomain: strings.customSubdomain + " " + strings.projectNameRequired,
      });
      return;
    }

    if (!validateSubdomain(value)) {
      if (value.length < 5) {
        setField("errors", {
          ...state.errors,
          subdomain: strings.subdomainTooShort,
        });
      } else if (value.length > 63) {
        setField("errors", {
          ...state.errors,
          subdomain: strings.subdomainTooLong,
        });
      } else {
        setField("errors", {
          ...state.errors,
          subdomain: strings.subdomainInvalid,
        });
      }
    } else {
      setField("errors", {
        ...state.errors,
        subdomain: "",
      });
      debouncedCheckSubdomain(value);
    }
  };

  const handleDomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setField("customDomain", value);
    setField("domainExists", false);

    if (value && !validateDomain(value)) {
      if (value.length < 3) {
        setField("errors", {
          ...state.errors,
          domain: strings.domainTooShort,
        });
      } else if (value.length > 253) {
        setField("errors", {
          ...state.errors,
          domain: strings.domainTooLong,
        });
      } else {
        setField("errors", {
          ...state.errors,
          domain: strings.domainInvalid,
        });
      }
    } else {
      setField("errors", {
        ...state.errors,
        domain: "",
      });
      debouncedCheckDomain(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let valid = true;
    const newErrors: State["errors"] = { ...state.errors };

    // Kiểm tra tên dự án
    if (!projectName.trim()) {
      valid = false;
      newErrors.projectName = strings.projectNameRequired;
    } else if (projectName.length > 25) {
      valid = false;
      newErrors.projectName = strings.projectNameTooLong;
    }

    // Kiểm tra subdomain (bắt buộc)
    if (!customSubdomain.trim()) {
      valid = false;
      newErrors.subdomain =
        strings.customSubdomain + " " + strings.projectNameRequired;
    } else {
      if (!validateSubdomain(customSubdomain)) {
        valid = false;
        if (customSubdomain.length < 5) {
          newErrors.subdomain = strings.subdomainTooShort;
        } else if (customSubdomain.length > 63) {
          newErrors.subdomain = strings.subdomainTooLong;
        } else {
          newErrors.subdomain = strings.subdomainInvalid;
        }
      }
      if (subdomainExists) {
        valid = false;
        newErrors.subdomain = strings.subdomainExists;
      }
    }

    // Kiểm tra domain (chỉ nếu customDomain không trống)
    if (customDomain) {
      if (!validateDomain(customDomain)) {
        valid = false;
        if (customDomain.length < 3) {
          newErrors.domain = strings.domainTooShort;
        } else if (customDomain.length > 253) {
          newErrors.domain = strings.domainTooLong;
        } else {
          newErrors.domain = strings.domainInvalid;
        }
      }
      if (domainExists) {
        valid = false;
        newErrors.domain = strings.domainExists;
      }
    }

    setState((prev) => ({ ...prev, errors: newErrors }));

    if (valid) {
      try {
        await updateProjectAction(projectId, {
          name: projectName,
          subdomain: customSubdomain,
          domain: customDomain,
          default_page: defaultPage.value,
        });
        router.refresh();
        onClose();
      } catch (error) {
        console.error("Đã xảy ra lỗi khi cập nhật dự án:", error);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white text-gray-900 rounded-md w-full max-w-2xl mx-4 md:mx-0 shadow-lg relative flex flex-col max-h-screen p-6">
        {/* Nút đóng modal */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          aria-label={strings.close}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <h2 className="text-2xl font-bold mb-4 text-left">
          {strings.projectSettings}
        </h2>

        {/* Tabs */}
        <div className="mb-4 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab("chung")}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "chung"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Chung
            </button>
            <button
              onClick={() => setActiveTab("nangcao")}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "nangcao"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Nâng Cao
            </button>
          </nav>
        </div>

        {/* Nội Dung Form với cuộn nếu cần */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          {activeTab === "chung" && (
            <div className="space-y-4">
              {/* Tên Dự Án */}
              <div className="mb-4">
                <label
                  htmlFor="projectName"
                  className="block text-sm font-medium mb-1"
                >
                  {strings.projectName}
                </label>
                <input
                  type="text"
                  id="projectName"
                  ref={firstInputRef}
                  className={`w-full p-2 px-4 border ${
                    errors.projectName ? "border-red-500" : "border-gray-300"
                  } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder={strings.enterProjectName}
                  value={projectName}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      projectName: e.target.value.slice(0, 25), // Giới hạn 25 ký tự
                      errors: {
                        ...prev.errors,
                        projectName: "", // Xóa lỗi khi người dùng nhập
                      },
                    }))
                  }
                  required
                  maxLength={25} // Thêm thuộc tính maxLength
                />
                <div className="flex justify-between mt-1">
                  {errors.projectName && (
                    <p className="text-sm text-red-600 flex items-center">
                      <FiAlertCircle className="mr-1" />
                      {errors.projectName}
                    </p>
                  )}
                  <p
                    className={`text-sm ${
                      projectName.length === 25
                        ? "text-red-600"
                        : "text-gray-500"
                    }`}
                  >
                    {projectName.length}/25 ký tự
                  </p>
                </div>
              </div>

              {/* Subdomain Tùy Chỉnh (Bắt Buộc) */}
              <div className="mb-4">
                <label
                  htmlFor="customSubdomain"
                  className="block text-sm font-medium mb-1"
                >
                  {strings.customSubdomain}
                </label>
                <div className="flex">
                  <input
                    type="text"
                    id="customSubdomain"
                    className={`flex-1 p-2 px-4 border ${
                      errors.subdomain ? "border-red-500" : "border-gray-300"
                    } rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder={strings.enterCustomSubdomain}
                    value={customSubdomain}
                    onChange={handleSubdomainChange}
                    required // Thêm thuộc tính required
                  />
                  <span className="inline-flex items-center px-3 py-2 bg-gray-200 text-gray-700 border border-l-0 border-gray-300 rounded-r-md">
                    .uyu.vn
                  </span>
                </div>
                {isCheckingSubdomain && (
                  <p className="mt-1 text-sm text-blue-600 flex items-center">
                    {strings.validatingSubdomain}
                  </p>
                )}
                {errors.subdomain ? (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <FiAlertCircle className="mr-1" />
                    {errors.subdomain}
                  </p>
                ) : (
                  customSubdomain &&
                  !isCheckingSubdomain &&
                  !subdomainExists && (
                    <p className="mt-1 text-sm text-green-600 flex items-center">
                      <FiCheckCircle className="mr-1" />
                      {strings.subdomainValid}
                    </p>
                  )
                )}
              </div>

              {/* Trang Mặc Định */}
              <div className="mb-4">
                <label
                  htmlFor="defaultPage"
                  className="block text-sm font-medium mb-1"
                >
                  {strings.defaultPage}
                </label>
                <select
                  id="defaultPage"
                  className="w-full p-2 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={defaultPage.value}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      defaultPage: {
                        name: e.target.options[e.target.selectedIndex].text,
                        value: e.target.value,
                      },
                    }))
                  }
                  required // Thêm thuộc tính required
                >
                  <option value="" disabled>
                    -- Chọn Trang Mặc Định --
                  </option>
                  {initialSettings?.pageListOptions.map((o) => (
                    <option value={o.value} key={o.value}>
                      {o.name}
                    </option>
                  ))}
                </select>
                {/*{errors.defaultPage && (*/}
                {/*  <p className="mt-1 text-sm text-red-600 flex items-center">*/}
                {/*    <FiAlertCircle className="mr-1" />*/}
                {/*    {errors.defaultPage}*/}
                {/*  </p>*/}
                {/*)}*/}
              </div>
            </div>
          )}

          {activeTab === "nangcao" && (
            <div className="space-y-4">
              {/* Tên Miền Tùy Chỉnh */}
              <div className="mb-4">
                <label
                  htmlFor="customDomain"
                  className="block text-sm font-medium mb-1"
                >
                  {strings.customDomain}
                </label>
                <input
                  type="text"
                  id="customDomain"
                  className={`w-full p-2 px-4 border ${
                    errors.domain ? "border-red-500" : "border-gray-300"
                  } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder={strings.enterCustomDomain}
                  value={customDomain}
                  onChange={handleDomainChange}
                />
                {isCheckingDomain && (
                  <p className="mt-1 text-sm text-blue-600 flex items-center">
                    {strings.validatingDomain}
                  </p>
                )}
                {errors.domain ? (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <FiAlertCircle className="mr-1" />
                    {errors.domain}
                  </p>
                ) : (
                  customDomain &&
                  !isCheckingDomain &&
                  !domainExists && (
                    <p className="mt-1 text-sm text-green-600 flex items-center">
                      <FiCheckCircle className="mr-1" />
                      {strings.domainValid}
                    </p>
                  )
                )}
              </div>

              {/* Hướng Dẫn DNS */}
              <div className="bg-gray-100 p-4 rounded-md">
                <h4 className="text-lg font-semibold mb-2 flex items-center">
                  <FiChevronRight className="mr-2 text-blue-600" />
                  {strings.dnsInstructions}
                </h4>
                <ol className="list-decimal list-inside space-y-3 text-sm">
                  <li>
                    <span className="font-medium">Đăng nhập</span> vào tài khoản
                    quản lý DNS của bạn tại nhà cung cấp tên miền (ví dụ:
                    GoDaddy, Namecheap, Cloudflare, v.v.).
                  </li>
                  <li>
                    <span className="font-medium">Đi tới phần quản lý DNS</span>{" "}
                    cho tên miền bạn muốn kết nối.
                  </li>
                  <li>
                    <span className="font-medium">
                      Thêm một bản ghi CNAME mới:
                    </span>
                    <ul className="list-disc list-inside mt-2 ml-4 space-y-1">
                      <li>
                        <span className="font-semibold">Tên:</span>{" "}
                        <code>@</code> hoặc tên subdomain bạn đã nhập.
                      </li>
                      <li>
                        <span className="font-semibold">Loại:</span> CNAME
                      </li>
                      <li>
                        <span className="font-semibold">Giá trị:</span>{" "}
                        <code>uyu.vn</code>
                      </li>
                      <li>
                        <span className="font-semibold">TTL:</span> Mặc định
                        hoặc 1 giờ.
                      </li>
                    </ul>
                  </li>
                  <li>
                    <span className="font-medium">Lưu các thay đổi</span> và chờ
                    khoảng từ 5 phút đến 48 giờ để các thay đổi DNS được cập
                    nhật toàn cầu.
                  </li>
                  <li>
                    <span className="font-medium">Kiểm tra kết nối</span> tên
                    miền của bạn trong trang cài đặt của dự án này để xác nhận
                    rằng tên miền đã được kết nối thành công.
                  </li>
                </ol>
                <p className="mt-3 text-sm text-gray-700">
                  <strong>Lưu ý:</strong> Các bước cụ thể có thể khác nhau tùy
                  thuộc vào nhà cung cấp dịch vụ tên miền của bạn. Nếu gặp khó
                  khăn, vui lòng tham khảo tài liệu hỗ trợ của nhà cung cấp hoặc
                  liên hệ với bộ phận hỗ trợ kỹ thuật của chúng tôi.
                </p>
              </div>
            </div>
          )}

          {/* Nút Hành Động */}
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              {strings.cancel}
            </button>
            <button
              type="submit"
              className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isCheckingSubdomain ||
                isCheckingDomain ||
                !!errors.subdomain ||
                !!errors.domain ||
                projectName.trim() === "" ||
                customSubdomain.trim() === "" ||
                domainExists ||
                subdomainExists ||
                (customSubdomain.length > 0 &&
                  (customSubdomain.length < 5 ||
                    customSubdomain.length > 63)) ||
                (customDomain.length > 0 &&
                  (customDomain.length < 3 || customDomain.length > 253))
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              disabled={
                isCheckingSubdomain ||
                isCheckingDomain ||
                !!errors.subdomain ||
                !!errors.domain ||
                projectName.trim() === "" ||
                customSubdomain.trim() === "" || // Bắt buộc customSubdomain
                domainExists ||
                subdomainExists ||
                (customSubdomain.length > 0 &&
                  (customSubdomain.length < 5 ||
                    customSubdomain.length > 63)) ||
                (customDomain.length > 0 &&
                  (customDomain.length < 3 || customDomain.length > 253))
              }
            >
              {strings.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectSettingsModal;
