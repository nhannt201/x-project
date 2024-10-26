
export interface LayoutResponsive {
  lg: ComponentType[];
  sm: ComponentType[];
  xs: ComponentType[];
}

export type ComponentType = {
  id: number;
  type: string;
  subtype?: string;
  content?: string;
  fontSize?: number;
  backgroundColor?: string;
  textColor?: string;
  width?: number;
  height?: number;
  isLocked?: boolean;
  borderRadius?: number; // Dành cho hình tròn hoặc góc bo
  customWidth?: number;
  customHeight?: number;
  objectFit?: string;

  // Cho component list
  listType?: "unordered" | "ordered";
  listItems?: string[];

  // Cho component social-media
  socialLinks?: { platform: string; url: string; icon?: string }[];

  // Cho component dropdown
  dropdownOptions?: string[];
  selectedOption?: string;
}  & Layout &
  TableType &
  ImageType &
  LineType;

type Layout = {
  x: number,
  y: number,
  w: number,
  h:number,
  minH: number,
  minW: number,
}

export type CellData = {
  content: string;
  formatting?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    backgroundColor?: string;
    textColor?: string;
    fontSize?: number;
  };
};
type TableType = {
  tableName?: string;
  tableData?: CellData[][];
};

type ImageType = {
  src?: string;
};

type LineType = {
  lineThickness?: number;
};
