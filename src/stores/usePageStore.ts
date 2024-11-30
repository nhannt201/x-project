import { create } from "zustand";
import { PageSettings } from "@/types/settings";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { MyMediaType } from "@/types/media";
import { PageOption } from "@/types/page";

type PageStoreType = {
  edited: boolean;
  setEdited: (newEdited: boolean) => void;
  config: PageSettings;
  setPageConfig: (config: Partial<PageSettings>) => void;
  pageMedia: MyMediaType;
  setPageMedia: (media: MyMediaType) => void;
  showMargins: boolean;
  setShowMargins: (showMargins: boolean) => void;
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
  showMargins: true,
  setShowMargins: (showMargins: boolean) => {
    set({ showMargins });
  },
  isSaveDraft: false,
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
  pageMedia: { media: [], total_media_sizes: 0 },
  setPageMedia: (media: MyMediaType) => {
    set({ pageMedia: media });
  },
  pageListOptions: [],
  setPageListOptions: (pageListOptions: PageOption[]) => {
    set({ pageListOptions });
  },
  pageThumbnailUrl: { thumbnailUrl: "", avatarUrl: "" },
  setPageThumbnailUrl: (props: { thumbnailUrl: string; avatarUrl: string }) => {
    set({ pageThumbnailUrl: props });
  },
}));
