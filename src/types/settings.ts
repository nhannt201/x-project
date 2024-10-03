
export type Settings  = LayoutSetting & PageSetting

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
  pageCustomPath: string;
  pageAlignment: AlignmentOptions;
  pageTitle: string;
  pageDescription: string;
  pageBackgroundColor: string;
  category: Category;
  }

export type AlignmentOptions = 'top-left' | 'top-center' | 'top-right' | 'center';
