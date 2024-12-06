"use client";

import React, { FC, useMemo, useCallback } from "react";
import { useParams } from "next/navigation";
import GeneralTab from "./GeneralTab";
import AdvancedTab from "./AdvancedTab";
import ActionButtons from "./ActionButtons";
import useProjectSettingsStore from "@/stores/useProjectSettingsStore"; // Import store
import { saveProjectAction } from "@/actions/projectActions";
import { isValidDomain, isValidSubdomain } from "@/utils/projectUltils";
import { useMessageStore } from "@/stores/useMessageStore";
import debounce from "lodash/debounce";
import { useUserContext } from "@/contexts/UserContext";
import { encryptData } from "@/utils/rsaClientUtils";
import { sendGTMEvent } from "@next/third-parties/google";
import { decryptHook } from "@/utils/clientEncryption";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { usePageStore } from "@/stores/usePageStore";
import { getMediaClient } from "@/actions/mediaActions";
import { MyMediaType } from "@/types/media";
import { useStorageStore } from "@/stores/useStorageStore";

interface ProjectSettingsModalProps {
  onClose: () => void;
}

const ProjectSettingsModal: FC<ProjectSettingsModalProps> = ({ onClose }) => {
  const { projectId } = useParams<{ projectId: string }>();
  const { publicKey } = useUserContext();
  const { data } = useProjectContext();
  const { projectData } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const pageListOptions = usePageStore((state) => state.pageListOptions);

  const pageOptions = useMemo(
    () =>
      pageListOptions.map((page) => ({
        value: page.id,
        name: page.title,
      })),
    [pageListOptions],
  );

  const setProjectMediaStore = useStorageStore(
    (state) => state.setProjectMedia,
  );

  // Sử dụng store
  const {
    projectName,
    customSubdomain,
    customDomain,
    errors,
    defaultPage,
    isCheckingSubdomain,
    subdomainExists,
    isCheckingDomain,
    domainExists,
    restrictAccess,
    isPublicWeb,
    iconUrl,
    webType,
    isShowSiteNameInTitle,
    gtmId,
    setField,
    checkSubdomain,
    checkDomain,
    reset,
    saveStore,
  } = useProjectSettingsStore();

  const setMessage = useMessageStore((state) => state.setMessage);

  // Handlers cho các thay đổi
  const handleProjectNameChange = (value: string) => {
    setField("projectName", value);
    setField("errors", { ...errors, projectName: "" });
  };

  const debouncedHandleGTMIDChange = useCallback(
    debounce((value: string) => {
      setField("gtmId", value);
      setField("errors", { ...errors, gtmId: "" });
    }, 50),
    [],
  );

  const handleSubdomainChange = (value: string) => {
    setField("customSubdomain", value);
    setField("subdomainExists", false);

    if (value === customSubdomain) {
      setField("errors", { ...errors, subdomain: "" });
      return;
    }

    if (!value) {
      setField("errors", { ...errors, subdomain: "Tên không được để trống." });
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
      setField("errors", { ...errors, subdomain: errorMsg });
    } else {
      setField("errors", { ...errors, subdomain: "" });
      checkSubdomain(value);
    }
  };

  const handleDomainChange = (value: string) => {
    setField("customDomain", value);
    setField("domainExists", false);

    if (value === customDomain) {
      setField("errors", { ...errors, domain: "" });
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
      setField("errors", { ...errors, domain: errorMsg });
    } else {
      setField("errors", { ...errors, domain: "" });
      checkDomain(value);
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

  // Handler để lưu thay đổi
  const handleSave = async () => {
    let valid = true;
    const newErrors = { ...errors };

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
        // Chỉ kiểm tra sự tồn tại nếu subdomain đã thay đổi so với ban đầu
        if (customSubdomain !== customSubdomain && subdomainExists) {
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
      // Chỉ kiểm tra sự tồn tại nếu domain đã thay đổi so với ban đầu
      if (customDomain !== customDomain && domainExists) {
        valid = false;
        newErrors.domain = "Tên miền đã tồn tại.";
      }
    }

    setField("errors", newErrors);

    if (valid) {
      setMessage({ shownBackdrop: true, backDropMessage: "Đang lưu..." });
      try {
        sendGTMEvent({
          event: "editProject",
          value: `clicked_save_project_success`,
        });

        const payload = {
          name: projectName,
          subdomain: customSubdomain,
          domain: customDomain,
          default_page: defaultPage?.value,
          type: webType,
          gtmId,
          config: {
            restrict_to_custom_domain: restrictAccess,
            is_show_search_engine: isPublicWeb,
            is_show_site_name_in_title: isShowSiteNameInTitle,
          },
        };
        const dataEncoded = encryptData(publicKey, payload);
        const data = await saveProjectAction({
          projectId,
          dataEncoded,
          projectIndex: projectData.id,
          fileIcon: faviconTemp.file,
        });

        onClose();
        setMessage({
          shown: true,
          shownBackdrop: false,
          message: "Đã lưu thông tin cài đặt web thành công!",
          severity: "success",
        });

        // bat dong bo sync khong can doi.

        if (faviconTemp?.file) {
          const mediaEncoded = await getMediaClient();
          const newMyMedia = JSON.parse(
            decryptHook(mediaEncoded, "my_media_client"),
          ) as MyMediaType;
          setProjectMediaStore(newMyMedia);
        }

        saveStore({
          projectName,
          customSubdomain,
          customDomain,
          restrictAccess,
          isPublicWeb,
          isShowSiteNameInTitle,
          webType,
          gtmId,
          iconUrl: data?.iconUrl ?? iconUrl,
        });
      } catch {
        setMessage({
          shown: true,
          shownBackdrop: false,
          message:
            "Đã có lỗi xảy ra khi lưu thông tin cài đặt web. Vui lòng thử lại sau!",
          severity: "error",
        });
      }
    }
  };

  const [activeTab, setActiveTab] = React.useState<"general" | "advanced">(
    "general",
  );
  const [faviconTemp, setFaviconTemp] = React.useState<{ file: File | null }>({
    file: null,
  });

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
              defaultPageOptions={pageOptions || []}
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
              handleGTMIDChange={debouncedHandleGTMIDChange}
              gtmId={gtmId === null ? "" : gtmId}
            />
          )}
        </form>
        {/* Nút Hành Động */}
        <ActionButtons
          onCancel={() => {
            onClose();
            reset();
            sendGTMEvent({
              event: "editProject",
              value: `clicked_close_edit_project`,
            });
          }}
          onSave={handleSave}
          isDisabled={isSaveDisabled}
        />
      </div>
    </div>
  );
};

export default ProjectSettingsModal;
