// src/types/layout.ts (hoặc nơi bạn định nghĩa các kiểu này)

export interface LayoutResponsive {
  lg: ComponentType[];
  sm: ComponentType[];
  xs: ComponentType[];
}

export type ComponentType = {
  id: number;
  type: string;
  subtype?: string;
  fontSize?: number;
  backgroundColor?: string;
  textColor?: string;
  width?: number | "auto";
  height?: number | "auto";
  borderRadius?: number;
  customWidth?: number | "auto";
  customHeight?: number | "auto";

  // Cho component dropdown
  // dropdownOptions?: string[];
  // selectedOption?: string;
} & Layout &
  TableType &
  ImageType &
  LineType &
  ShapeType &
  TextType &
  ButtonType &
  FlowType &
  EffectType &
  DropImageType;

type Layout = {
  x: number;
  y: number;
  w: number;
  h: number;
  minH: number;
  minW: number;
};

export type CellFormatting = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  textColor?: string;
  backgroundColor?: string;
  fontSize?: number;
};

export type CellData = {
  content?: string;
  formatting?: CellFormatting;
};

type TableType = {
  tableName?: string;
  tableData?: CellData[][];
};

export type ImageType = {
  src?: string;
  objectFit?: "fill" | "contain" | "cover" | "none" | "scale-down";
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderColor?: string;
  borderThickness?: number;
  priority?: boolean;
  borderRadius?: number;
};

type LineType = {
  lineThickness?: number;
};

type ShapeType = {
  shapeType?: "circle" | "rectangle" | "square" | string;
};

export type ToggleableFormattingStyle =
  | "bold"
  | "italic"
  | "underline"
  | "line-through";

export type TextType = {
  textType?: "paragraph" | "heading";
  headingLevel?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  content?: string;
  fontSize?: number;
  textColor?: string;
  backgroundColor?: string;
  textStyles?: ToggleableFormattingStyle[];
};

export type ButtonType = {
  content?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderColor?: string; // Đã loại bỏ việc chỉnh sửa này sau
  borderThickness?: number;
  hoverBackgroundColor?: string; // Thêm thuộc tính màu nền khi hover
};

type FlowType = {
  actionType?: string;
  triggerType?: string;
  targetPage?: string;
  emailAddress?: string;
  phoneNumber?: string | number;
  openInNewTab?: boolean;
  url?: string;
};

export type EffectList =
  | "none"
  | "zoomIn"
  | "zoomOut"
  | "fadeIn"
  | "fadeOut"
  | "partialFade"
  | "continuousRotate"
  | "bounceUp"
  | "bounceDown"
  | "slideInLeft"
  | "slideInRight"
  | "flipX"
  | "flipY"
  | "shake"
  | "blackAndWhite"
  | "pulse"
  | "grow"
  | "shrink"
  | "slideInUp"
  | "slideInDown"
  | "bounceLeft"
  | "bounceRight";
type EffectType = {
  appearEffect?: EffectList;
  hoverEffect?: EffectList;
  clickEffect?: EffectList;
};

export type DropImageType = {
  src?: string;
  width?: number;
  height?: number;
  type?: string;
};
