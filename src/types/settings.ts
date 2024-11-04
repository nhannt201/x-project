export type Settings = LayoutSetting & PageSEOConfig;

export interface LayoutSetting {
  layoutWidth?: number;
  layoutHeight: number;
  layoutColor: string;
  layoutFont?: string;
}

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
}
