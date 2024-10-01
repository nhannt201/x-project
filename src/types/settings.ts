
export type Settings  = LayoutSetting & PageSetting

export interface LayoutSetting {
  // Layout settings
  autoWidth: boolean;
  layoutWidth: number;
  layoutHeight: number;
  layoutColor: string;
}

export interface PageSetting {
  pageCustomUrl: string;
  pageAlignment: AlignmentOptions;
  pageTitle: string;
  pageDescription: string;
  pageBackgroundColor: string;
  }

export type AlignmentOptions = 'top-left' | 'top-center' | 'top-right' | 'center';
