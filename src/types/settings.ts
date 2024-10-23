export type Settings = LayoutSetting & PageSetting & PageSEOConfig;

export interface LayoutSetting {
  // Layout settings
  autoWidth: boolean;
  layoutWidth: number;
  layoutHeight: number;
  layoutColor: string;
}

export interface PageSetting {
  pageAlignment: AlignmentOptions;
  pageBackgroundColor: string;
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
