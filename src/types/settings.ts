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

export type GridPage = {
  rows: number;
  cols: number;
};

export type GridsConfig = {
  mobile: GridPage;
  tablet: GridPage;
  desktop: GridPage;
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
  grids: GridsConfig;
}
