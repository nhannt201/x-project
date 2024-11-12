import { create } from "zustand";
import { PageSettings } from "@/types/settings";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";

type ActiveTab = "general" | "advanced";

interface SettingsStoreState {
  settings: PageSettings;
  activeTab: ActiveTab;
  customPathValid: boolean;
  customPathError: string;
  isCheckingPath: boolean;
  titleValid: boolean;
  titleError: string;
  isSaving: boolean;
  setSettings: (settings: Partial<PageSettings>) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setCustomPathValid: (valid: boolean) => void;
  setCustomPathError: (error: string) => void;
  setIsCheckingPath: (checking: boolean) => void;
  setTitleValid: (valid: boolean) => void;
  setTitleError: (error: string) => void;
  setIsSaving: (saving: boolean) => void;
  resetSettings: () => void;
}

export const usePageSettingsStore = create<SettingsStoreState>((set) => ({
  settings: DEFAULT_PAGE_CONFIG,
  activeTab: "general" as ActiveTab,
  customPathValid: true,
  customPathError: "",
  isCheckingPath: false,
  titleValid: true,
  titleError: "",
  isSaving: false,
  setSettings: (settings) => {
    const currentSettings = usePageSettingsStore.getState().settings;
    set({ settings: { ...currentSettings, ...settings } });
  },
  setActiveTab: (tab) => set({ activeTab: tab }),
  setCustomPathValid: (valid) => set({ customPathValid: valid }),
  setCustomPathError: (error) => set({ customPathError: error }),
  setIsCheckingPath: (checking) => set({ isCheckingPath: checking }),
  setTitleValid: (valid) => set({ titleValid: valid }),
  setTitleError: (error) => set({ titleError: error }),
  setIsSaving: (saving) => set({ isSaving: saving }),
  resetSettings: () =>
    set({
      settings: DEFAULT_PAGE_CONFIG,
      activeTab: "general",
      customPathValid: true,
      customPathError: "",
      isCheckingPath: false,
      titleValid: true,
      titleError: "",
      isSaving: false,
    }),
}));
