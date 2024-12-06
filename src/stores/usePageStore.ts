import { create } from "zustand";
import { PageSettings } from "@/types/settings";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { Page, PageOption } from "@/types/page";

type PageStoreType = {
  edited: boolean;
  setEdited: (newEdited: boolean) => void;
  config: PageSettings;
  setPageConfig: (config: Partial<PageSettings>) => void;
  showMargins: boolean;
  setShowMargins: (showMargins: boolean) => void;
  showGrids: boolean;
  setShowGrids: (showGrids: boolean) => void;
  isSaveDraft: boolean;
  setIsSaveDraft: (val: boolean) => void;
  isPagePublished: boolean;
  setPagePublished: (val: boolean) => void;
  isWebPublished: boolean;
  setWebPublished: (val: boolean) => void;
  pageListOptions: PageOption[];
  setPageListOptions: (PageOption: PageOption[]) => void;
  pageThumbnailUrl: { thumbnailUrl: string; avatarUrl: string };
  setPageThumbnailUrl: (props: {
    thumbnailUrl: string;
    avatarUrl: string;
  }) => void;
  pageList: Page[];
  setPageList: (pageList: Page[]) => void;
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
  showGrids: false,
  setShowGrids: (showGrids: boolean) => {
    set({ showGrids });
  },
  isSaveDraft: true,
  setIsSaveDraft: (val: boolean) => {
    set({ isSaveDraft: val });
  },
  isPagePublished: false,
  setPagePublished: (val: boolean) => {
    set({ isPagePublished: val });
  },
  isWebPublished: false,
  setWebPublished: (val: boolean) => {
    set({ isWebPublished: val });
  },
  pageListOptions: [],
  setPageListOptions: (pageListOptions: PageOption[]) => {
    set({ pageListOptions });
  },
  pageThumbnailUrl: { thumbnailUrl: "", avatarUrl: "" },
  setPageThumbnailUrl: (props: { thumbnailUrl: string; avatarUrl: string }) => {
    set({ pageThumbnailUrl: props });
  },
  pageList: [],
  setPageList: (pageList: Page[]) => {
    set({ pageList: pageList });
  },
}));
