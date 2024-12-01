import { create } from "zustand";
import {
  checkSubdomainAction,
  checkDomainAction,
} from "@/actions/projectActions";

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

interface ProjectSettingsStoreProps {
  projectName: string;
  customSubdomain: string;
  customDomain: string;
  restrictAccess: boolean;
  isPublicWeb: boolean;
  iconUrl?: string;
  webType: string;
  isShowSiteNameInTitle: boolean;
  gtmId?: string;
  defaultPage: DefaultPage;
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
  initialize: (initialSettings: Partial<ProjectSettingsStoreProps>) => void;
  saveStore: (initialSettings: Partial<ProjectSettingsStoreProps>) => void;
  checkSubdomain: (initialSubdomain: string) => void;
  checkDomain: (initialDomain: string) => void;
  reset: () => void;
  defaultInitialize: Partial<ProjectSettingsStoreProps>;
  setIconUrl: (iconUrl: string) => void;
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

  // deufalt data

  defaultInitialize: {
    projectName: "",
    customSubdomain: "",
    customDomain: "",
    restrictAccess: false,
    isPublicWeb: false,
    iconUrl: "",
    webType: "",
    isShowSiteNameInTitle: false,
    defaultPage: {
      name: "Không có",
      value: "",
    },
  },

  // Hàm khởi tạo từ initialSettings
  initialize: (initialSettings) => {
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
    });

    set({ defaultInitialize: initialSettings });
  },

  saveStore: (initialSettings: Partial<ProjectSettingsStoreProps>) => {
    set(initialSettings);
    set({
      defaultInitialize: {
        ...initialSettings,
        defaultPage: useProjectSettingsStore.getState().defaultPage,
      },
    });
  },

  // Hàm kiểm tra subdomain với debounce
  checkSubdomain: async (initialSubdomain: string) => {
    if (!initialSubdomain) return;

    set({ isCheckingSubdomain: true });
    try {
      const { exists } = await checkSubdomainAction(initialSubdomain);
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
  },

  // Hàm kiểm tra domain với debounce
  checkDomain: async (initialDomain) => {
    if (!initialDomain) return;

    set({ isCheckingDomain: true });
    try {
      const { exists } = await checkDomainAction(initialDomain);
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
  },

  // Hàm reset trạng thái về mặc định
  reset: () => set(useProjectSettingsStore.getState().defaultInitialize),
  setIconUrl: (iconUrl: string) => {
    set({ iconUrl });
  },
}));

export default useProjectSettingsStore;
