import { LayoutSetting, PageSetting } from "@/types/settings";

export const DEFAULT_CONFIG: {
  pageSettings: PageSetting;
  layoutSettings: LayoutSetting;
} = {
  pageSettings: {
    pageAlignment: "top-center",
    pageBackgroundColor: "#e5e7eb",
  },
  layoutSettings: {
    autoWidth: false,
    layoutColor: "#ffffff",
    layoutWidth: 1280,
    layoutHeight: 1024,
  },
};
