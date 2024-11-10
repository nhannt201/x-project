"use client";

import React, { FC, useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import GeneralTab from "./ProjectSetting/GeneralTab";
import AdvancedTab from "./ProjectSetting/AdvancedTab";
import ActionButtons from "./ProjectSetting/ActionButtons";
import { isValidSubdomain, isValidDomain } from "@/utils/projectUltils";
import {
  checkSubdomainAction,
  checkDomainAction,
  saveProjectAction,
} from "@/app/actions/projectActions";
import debounce from "lodash.debounce";

interface ProjectSettingsModalProps {
  onClose: () => void;
  initialSettings: {
    projectName: string;
    customSubdomain: string;
    customDomain: string;
    defaultPage: { name: string; value: string };
    pageListOptions: { name: string; value: string }[];
    restrictAccess: boolean;
    isPublicWeb: boolean;
    iconUrl?: string;
    webType: string;
    isShowSiteNameInTitle: boolean;
  };
  projectIndex: number;
}

interface State {
  projectName: string;
  customSubdomain: string;
  customDomain: string;
  defaultPage: { name: string; value: string };
  errors: {
    projectName?: string;
    subdomain: string;
    domain: string;
    dns?: string;
  };
  isCheckingSubdomain: boolean;
  subdomainExists: boolean;
  isCheckingDomain: boolean;
  domainExists: boolean;
  restrictAccess: boolean;
  isPublicWeb: boolean;
  iconUrl?: string;
  webType: string;
  isShowSiteNameInTitle: boolean;
}

const ProjectSettingsModal: FC<ProjectSettingsModalProps> = ({
  onClose,
  initialSettings,
  projectIndex,
}) => {
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState<"general" | "advanced">("general");
  const [faviconTemp, setFaviconTemp] = useState<{ file: File | null }>({
    file: null,
  });
  const [state, setState] = useState<State>({
    projectName: initialSettings.projectName || "",
    customSubdomain: initialSettings.customSubdomain || "",
    customDomain: initialSettings.customDomain || "",
    defaultPage: initialSettings.defaultPage || {
      name: "Không có",
      value: "",
    },
    errors: { subdomain: "", domain: "", dns: "" },
    isCheckingSubdomain: false,
    subdomainExists: false,
    isCheckingDomain: false,
    domainExists: false,
    restrictAccess: initialSettings.restrictAccess ?? false,
    isPublicWeb: initialSettings.isPublicWeb,
    iconUrl: initialSettings.iconUrl,
    webType: initialSettings.webType,
    isShowSiteNameInTitle: initialSettings.isShowSiteNameInTitle,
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
    restrictAccess,
    isPublicWeb,
    iconUrl,
    webType,
    isShowSiteNameInTitle,
  } = state;
  const router = useRouter();
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  const setField = useCallback((field: keyof State, value: unknown) => {
    setState((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Debounced function to check subdomain
  const debouncedCheckSubdomain = useRef(
    debounce(async (value: string) => {
      // **Thêm điều kiện kiểm tra xem giá trị có khác với ban đầu hay không**
      if (
        value &&
        isValidSubdomain(value) &&
        value !== initialSettings.customSubdomain
      ) {
        setField("isCheckingSubdomain", true);
        try {
          const { exists } = await checkSubdomainAction(value);
          setField("subdomainExists", exists);
          setField("errors", {
            ...state.errors,
            subdomain: exists ? "Tên miền phụ đã tồn tại." : "",
          });
        } catch {
          setField("errors", {
            ...state.errors,
            subdomain: "Lỗi khi kiểm tra tên miền phụ.",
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

  // Debounced function to check domain
  const debouncedCheckDomain = useRef(
    debounce(async (value: string) => {
      // **Thêm điều kiện kiểm tra xem giá trị có khác với ban đầu hay không**
      if (
        value &&
        isValidDomain(value) &&
        value !== initialSettings.customDomain
      ) {
        setField("isCheckingDomain", true);
        try {
          const { exists } = await checkDomainAction(value);
          setField("domainExists", exists);
          setField("errors", {
            ...state.errors,
            domain: exists ? "Tên miền đã tồn tại." : "",
          });
        } catch {
          setField("errors", {
            ...state.errors,
            domain: "Lỗi khi kiểm tra tên miền.",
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

  // Handlers for changes
  const handleProjectNameChange = (value: string) => {
    setField("projectName", value);
    setField("errors", {
      ...state.errors,
      projectName: "",
    });
  };

  const handleSubdomainChange = (value: string) => {
    setField("customSubdomain", value);
    setField("subdomainExists", false);

    if (value === initialSettings.customSubdomain) {
      // **Nếu giá trị không thay đổi so với ban đầu, bỏ qua kiểm tra trùng lặp**
      setField("errors", {
        ...state.errors,
        subdomain: "",
      });
      return;
    }

    if (!value) {
      setField("errors", {
        ...state.errors,
        subdomain: "Tên không được để trống.",
      });
      return;
    }

    if (!isValidSubdomain(value)) {
      let errorMsg = "";
      if (value.length < 5) {
        errorMsg = "Tối thiểu 5 ký tự.";
      } else if (value.length > 63) {
        errorMsg = "Tối đa 63 ký tự.";
      } else {
        errorMsg = "Tên miền phụ không hợp lệ.";
      }
      setField("errors", {
        ...state.errors,
        subdomain: errorMsg,
      });
    } else {
      setField("errors", {
        ...state.errors,
        subdomain: "",
      });
      debouncedCheckSubdomain(value);
    }
  };

  const handleDomainChange = (value: string) => {
    setField("customDomain", value);
    setField("domainExists", false);

    if (value === initialSettings.customDomain) {
      // **Nếu giá trị không thay đổi so với ban đầu, bỏ qua kiểm tra trùng lặp**
      setField("errors", {
        ...state.errors,
        domain: "",
      });
      return;
    }

    if (value && !isValidDomain(value)) {
      let errorMsg = "";
      if (value.length < 3) {
        errorMsg = "Tối thiểu 3 ký tự.";
      } else if (value.length > 253) {
        errorMsg = "Tối đa 253 ký tự.";
      } else {
        errorMsg = "Tên miền không hợp lệ.";
      }
      setField("errors", {
        ...state.errors,
        domain: errorMsg,
      });
    } else {
      setField("errors", {
        ...state.errors,
        domain: "",
      });
      debouncedCheckDomain(value);
    }
  };

  const handleRestrictAccessChange = (value: boolean) => {
    setField("restrictAccess", value);
  };

  const handleDefaultPageChange = (value: { name: string; value: string }) => {
    setField("defaultPage", value);
  };

  const handleVisibilityChange = (value: boolean) => {
    setField("isPublicWeb", value);
  };

  const handleChangeWebType = (value: string) => {
    setField("webType", value);
  };

  const handleShowSiteNameInTitle = (value: boolean) => {
    setField("isShowSiteNameInTitle", value);
  };

  // Handler to save changes
  const handleSave = async () => {
    let valid = true;
    const newErrors = { ...state.errors };

    // Kiểm tra tên dự án
    if (!projectName.trim()) {
      valid = false;
      newErrors.projectName = "Tên không được để trống.";
    } else if (projectName.length > 25) {
      valid = false;
      newErrors.projectName = "Tên không quá 25 ký tự.";
    }

    // Kiểm tra subdomain nếu không hạn chế truy cập qua tên miền tùy chỉnh
    if (!restrictAccess) {
      if (!customSubdomain.trim()) {
        valid = false;
        newErrors.subdomain = "Tên không được để trống.";
      } else {
        if (!isValidSubdomain(customSubdomain)) {
          valid = false;
          if (customSubdomain.length < 5) {
            newErrors.subdomain = "Tối thiểu 5 ký tự.";
          } else if (customSubdomain.length > 63) {
            newErrors.subdomain = "Tối đa 63 ký tự.";
          } else {
            newErrors.subdomain = "Tên miền phụ không hợp lệ.";
          }
        }
        // **Chỉ kiểm tra sự tồn tại nếu subdomain đã thay đổi so với ban đầu**
        if (
          customSubdomain !== initialSettings.customSubdomain &&
          subdomainExists
        ) {
          valid = false;
          newErrors.subdomain = "Tên miền phụ đã tồn tại.";
        }
      }
    }

    // Kiểm tra domain
    if (customDomain) {
      if (!isValidDomain(customDomain)) {
        valid = false;
        if (customDomain.length < 3) {
          newErrors.domain = "Tối thiểu 3 ký tự.";
        } else if (customDomain.length > 253) {
          newErrors.domain = "Tối đa 253 ký tự.";
        } else {
          newErrors.domain = "Tên miền không hợp lệ.";
        }
      }
      // **Chỉ kiểm tra sự tồn tại nếu domain đã thay đổi so với ban đầu**
      if (customDomain !== initialSettings.customDomain && domainExists) {
        valid = false;
        newErrors.domain = "Tên miền đã tồn tại.";
      }
    }

    setState((prev) => ({ ...prev, errors: newErrors }));

    if (valid) {
      try {
        const payload = {
          name: projectName,
          subdomain: customSubdomain,
          domain: customDomain,
          default_page: defaultPage.value,
          type: webType,
          config: {
            restrict_to_custom_domain: restrictAccess,
            is_show_search_engine: isPublicWeb,
            is_show_site_name_in_title: isShowSiteNameInTitle,
          },
        };
        await saveProjectAction({
          projectId,
          payload,
          projectIndex,
          fileIcon: faviconTemp?.file,
        });
        router.refresh();
        onClose();
      } catch (error) {
        console.error("Lỗi khi cập nhật dự án:", error);
        // Bạn có thể thêm xử lý lỗi ở đây, ví dụ hiển thị thông báo lỗi cho người dùng
      }
    }
  };

  const isSaveDisabled =
    isCheckingSubdomain ||
    isCheckingDomain ||
    !!errors.subdomain ||
    !!errors.domain ||
    !!errors.dns ||
    projectName.trim() === "" ||
    (!restrictAccess && customSubdomain.trim() === "") ||
    domainExists ||
    subdomainExists ||
    (customSubdomain.length > 0 &&
      (customSubdomain.length < 5 || customSubdomain.length > 63)) ||
    (customDomain.length > 0 &&
      (customDomain.length < 3 || customDomain.length > 253));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white text-gray-900 rounded-md w-full max-w-2xl mx-4 md:mx-0 shadow-lg relative flex flex-col max-h-screen p-6">
        {/* Nút đóng modal */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          aria-label="Đóng"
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

        <h2 className="text-2xl font-bold mb-4 text-left">Cài Đặt Web</h2>

        {/* Tabs */}
        <div className="mb-4 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab("general")}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "general"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Chung
            </button>
            <button
              onClick={() => setActiveTab("advanced")}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "advanced"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Nâng Cao
            </button>
          </nav>
        </div>

        {/* Nội Dung Form với cuộn nếu cần */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex-1 overflow-y-auto max-h-[60vh]"
        >
          {activeTab === "general" && (
            <GeneralTab
              projectName={projectName}
              onProjectNameChange={handleProjectNameChange}
              projectNameError={errors.projectName}
              customSubdomain={customSubdomain}
              onCustomSubdomainChange={handleSubdomainChange}
              subdomainError={errors.subdomain}
              isCheckingSubdomain={isCheckingSubdomain}
              subdomainExists={subdomainExists}
              defaultPage={defaultPage}
              onDefaultPageChange={handleDefaultPageChange}
              defaultPageOptions={initialSettings?.pageListOptions || []}
              setFaviconTemp={setFaviconTemp}
              projectIconUrl={iconUrl}
              webType={webType}
              onChangeWebType={handleChangeWebType}
            />
          )}

          {activeTab === "advanced" && (
            <AdvancedTab
              customDomain={customDomain}
              onCustomDomainChange={handleDomainChange}
              domainError={errors.domain}
              isCheckingDomain={isCheckingDomain}
              domainExists={domainExists}
              onRestrictAccessChange={handleRestrictAccessChange}
              restrictAccess={restrictAccess}
              onVisibilityChange={handleVisibilityChange}
              isPublic={isPublicWeb}
              projectName={projectName}
              showSiteNameInTitle={isShowSiteNameInTitle}
              onShowSiteNameInTitleChange={handleShowSiteNameInTitle}
            />
          )}
        </form>
        {/* Nút Hành Động */}
        <ActionButtons
          onCancel={onClose}
          onSave={handleSave}
          isDisabled={isSaveDisabled}
        />
      </div>
    </div>
  );
};

export default ProjectSettingsModal;
