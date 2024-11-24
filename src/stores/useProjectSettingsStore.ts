import { create } from "zustand";
import { debounce } from "lodash";
import {
  checkSubdomainAction,
  checkDomainAction,
} from "@/app/actions/projectActions";
import { isValidSubdomain, isValidDomain } from "@/utils/projectUltils";

interface DefaultPage {
  name: string;
  value: string;
}

interface Errors {
  projectName?: string;
  subdomain: string;
  domain: string;
  dns?: string;
}

interface ProjectSettingsState {
  projectName: string;
  customSubdomain: string;
  customDomain: string;
  defaultPage: DefaultPage;
  errors: Errors;
  isCheckingSubdomain: boolean;
  subdomainExists: boolean;
  isCheckingDomain: boolean;
  domainExists: boolean;
  restrictAccess: boolean;
  isPublicWeb: boolean;
  iconUrl?: string;
  webType: string;
  gtmId?: string;
  isShowSiteNameInTitle: boolean;
  setField: (field: keyof ProjectSettingsState, value: unknown) => void;
  initialize: (
    initialSettings: ProjectSettingsModalProps["initialSettings"],
  ) => void;
  checkSubdomain: (initialSubdomain: string) => (value: string) => void;
  checkDomain: (initialDomain: string) => (value: string) => void;
  reset: () => void;
}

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
    gtmId?: string;
  };
  projectIndex: number;
}

const useProjectSettingsStore = create<ProjectSettingsState>((set, get) => ({
  // Khởi tạo trạng thái ban đầu
  projectName: "",
  customSubdomain: "",
  customDomain: "",
  defaultPage: { name: "", value: "" },
  errors: { subdomain: "", domain: "", dns: "" },
  isCheckingSubdomain: false,
  subdomainExists: false,
  isCheckingDomain: false,
  domainExists: false,
  restrictAccess: false,
  isPublicWeb: false,
  iconUrl: "",
  webType: "",
  isShowSiteNameInTitle: false,
  gtmId: "",

  // Hàm để thiết lập giá trị cho một trường cụ thể
  setField: (field, value) =>
    set({ [field]: value } as Pick<
      ProjectSettingsState,
      keyof ProjectSettingsState
    >),

  // Hàm khởi tạo từ initialSettings
  initialize: (initialSettings) =>
    set({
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
      gtmId: initialSettings.gtmId,
    }),

  // Hàm kiểm tra subdomain với debounce
  checkSubdomain: (initialSubdomain) =>
    debounce(async (value: string) => {
      if (value && isValidSubdomain(value) && value !== initialSubdomain) {
        set({ isCheckingSubdomain: true });
        try {
          const { exists } = await checkSubdomainAction(value);
          set({
            subdomainExists: exists,
            errors: {
              ...get().errors,
              subdomain: exists ? "Tên miền phụ đã tồn tại." : "",
            },
          });
        } catch {
          set({
            errors: {
              ...get().errors,
              subdomain: "Lỗi khi kiểm tra tên miền phụ.",
            },
          });
        } finally {
          set({ isCheckingSubdomain: false });
        }
      } else {
        set({
          subdomainExists: false,
          errors: {
            ...get().errors,
            subdomain: "",
          },
        });
      }
    }, 500),

  // Hàm kiểm tra domain với debounce
  checkDomain: (initialDomain) =>
    debounce(async (value: string) => {
      if (value && isValidDomain(value) && value !== initialDomain) {
        set({ isCheckingDomain: true });
        try {
          const { exists } = await checkDomainAction(value);
          set({
            domainExists: exists,
            errors: {
              ...get().errors,
              domain: exists ? "Tên miền đã tồn tại." : "",
            },
          });
        } catch {
          set({
            errors: {
              ...get().errors,
              domain: "Lỗi khi kiểm tra tên miền.",
            },
          });
        } finally {
          set({ isCheckingDomain: false });
        }
      } else {
        set({
          domainExists: false,
          errors: {
            ...get().errors,
            domain: "",
          },
        });
      }
    }, 500),

  // Hàm reset trạng thái về mặc định
  reset: () =>
    set({
      projectName: "",
      customSubdomain: "",
      customDomain: "",
      defaultPage: { name: "", value: "" },
      errors: { subdomain: "", domain: "", dns: "" },
      isCheckingSubdomain: false,
      subdomainExists: false,
      isCheckingDomain: false,
      domainExists: false,
      restrictAccess: false,
      isPublicWeb: false,
      iconUrl: "",
      webType: "",
      isShowSiteNameInTitle: false,
    }),
}));

export default useProjectSettingsStore;
