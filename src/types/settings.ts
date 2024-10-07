export type Settings = LayoutSetting & PageSetting & PageSEOConfig;

export interface LayoutSetting {
  // Layout settings
  autoWidth: boolean;
  layoutWidth: number;
  layoutHeight: number;
  layoutColor: string;
  template: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface PageSetting {
  pageAlignment: AlignmentOptions;
  pageBackgroundColor: string;
  category: Category;
}

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
}

export type AlignmentOptions =
  | "top-left"
  | "top-center"
  | "top-right"
  | "center";
