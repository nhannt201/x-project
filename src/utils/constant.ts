import { LayoutSetting, PageSetting } from "@/types/settings";

export const DEFAULT_CONFIG: {
  pageSettings: PageSetting;
  layoutSettings: LayoutSetting;
} = {
  pageSettings: {
    category: {
      id: "",
      name: "",
      color: "#000000",
    },
    pageAlignment: "top-center",
    pageBackgroundColor: "#e5e7eb",
  },
  layoutSettings: {
    template: "none",
    autoWidth: false,
    layoutColor: "#ffffff",
    layoutWidth: 1280,
    layoutHeight: 1024,
  },
};
