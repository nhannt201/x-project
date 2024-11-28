import { create } from "zustand";
import { PageSettings } from "@/types/settings";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";

type PageStoreType = {
  edited: boolean;
  setEdited: (newEdited: boolean) => void;
  config: PageSettings;
  setPageConfig: (config: Partial<PageSettings>) => void;
  showMargins: boolean;
  setShowMargins: (showMargins: boolean) => void;
};

export const usePageStore = create<PageStoreType>((set) => ({
  config: DEFAULT_PAGE_CONFIG,
  setPageConfig: (config: Partial<PageSettings>) => {
    const oldConfigs = usePageStore.getState().config;
    set({ config: { ...oldConfigs, ...config } });
  },
  edited: false,
  setEdited: (newEdited: boolean) => {
    set({ edited: newEdited });
  },
  showMargins: false,
  setShowMargins: (showMargins: boolean) => {
    set({ showMargins });
  },
}));
