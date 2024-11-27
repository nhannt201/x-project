export type MarginsPage = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type MarginsConfig = {
  mobile: MarginsPage;
  tablet: MarginsPage;
  desktop: MarginsPage;
};

export interface PageSettings {
  width?: number;
  backgroundColor: string;
  font?: string;
  path: string;
  title: string;
  description?: string;
  keywords?: string;
  heightDesktop: number;
  heightTablet: number;
  heightMobile: number;
  hideSEO: boolean;
  margins: MarginsConfig;
}
