import { Layout } from "react-grid-layout";
import { IconType } from "react-icons";
import { Property } from "csstype";

export interface LayoutResponsive {
  lg: ComponentType[];
  sm: ComponentType[];
  xs: ComponentType[];
}

export type ComponentData = ImageType &
  LineType &
  ShapeType &
  TextType &
  ButtonType &
  FlowType &
  EffectType &
  DropImageType;

export type ComponentInitType = {
  type: string;
  name: string;
  data: ComponentData;
  width: number;
  height: number;
  icon: IconType;
};

export type ComponentType = {
  id: string;
  type: string;
  layout: Layout;
  data: ComponentData;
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
  subtype?: Property.BorderTopStyle | undefined;
};

type ShapeType = {
  shapeType?: "circle" | "rectangle" | "square" | string;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  backgroundColor?: string;
  borderRadius?: number;
  subtype?: Property.BorderTopStyle | undefined;
};

export type ToggleableFormattingStyle =
  | "bold"
  | "italic"
  | "underline"
  | "lineThrough"; // Sử dụng camelCase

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
