import { Layout } from "react-grid-layout";
import { IconType } from "react-icons";
import { Property } from "csstype";
import { OutputData } from "@editorjs/editorjs";

export type FontWeight = "normal" | "bold" | "bolder" | "lighter" | number;

export interface LayoutResponsive {
  lg: ComponentType[];
  sm: ComponentType[];
  xs: ComponentType[];
}

export type ComponentData =
  | ImageType
  | VideoType
  | AudioType
  | LineType
  | ShapeType
  | TextType
  | ButtonType
  | FlowType
  | EffectType
  | GroupItemData
  | IframeType
  | YouTubeEmbedType
  | HeaderType
  | PostListType
  | SlideshowType
  | MapEmbedType
  | ClockType
  | DateDisplayType
  | KeywordDisplayType
  | SearchType
  | EmptySpaceType
  | LinkType
  | ShapeBorderEffectType
  | ShapeHoverEffectType
  | OutputData
  | AccordionType
  | TextRotatorType
  | ImageRotatorType
  | CounterType
  | ContinuousScrollingBannerType
  | TypewriterEffectType;

export type GroupItemData = {
  data: ComponentType[];
  layout: Layout;
};

export type ComponentInitType = {
  id?: string;
  type: string;
  name?: string;
  data: ComponentData;
  width: number;
  height: number;
  icon?: IconType;
};

export type ComponentType = {
  id: string;
  type: string;
  name?: string;
  sectionId?: string;
  layout: Layout;
  data: ComponentData;
};

// Typewriter Effect

export type TypewriterEffectType = {
  texts: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseTime?: number;
  textColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  fontWeight?: FontWeight;
};

// Continuous Scrolling Banner

export type ContinuousScrollingBannerType = {
  text?: string;
  backgroundOption?: "gradient" | "solid"; // Lựa chọn nền
  backgroundGradient?: string;
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: FontWeight;
  scrollDuration?: number;
};

// Counter Type

export type CounterType = {
  targetNumber?: number; // Số cần đếm đến
  duration?: number; // Thời gian đếm (ms)
  textColor?: string; // Màu chữ
  backgroundColor?: string; // Màu nền
  fontSize?: number; // Kích thước font
  fontWeight?: FontWeight; // Trọng lượng font
};

// Image Rotator

export interface ImageRotatorType {
  images?: ImageType[]; // Mảng hình ảnh
  interval?: number; // Thời gian hiển thị mỗi hình ảnh (giây)
  transitionEffect?:
    | "none"
    | "fade"
    | "slide-up"
    | "slide-down"
    | "slide-left"
    | "slide-right";
  transitionDuration?: number; // Thời gian hiệu ứng chuyển đổi (giây)
  xDistance?: number; // Khoảng cách X cho hiệu ứng
  yDistance?: number; // Khoảng cách Y cho hiệu ứng
  loop?: boolean; // Lặp vô hạn
}

// Text Rotator

export interface TextRotatorType {
  texts?: string[];
  textColors?: string[]; // Mảng màu cho mỗi văn bản
  defaultColor?: string; // Màu mặc định
  interval?: number; // Thời gian hiển thị mỗi văn bản (giây)
  transitionEffect?:
    | "none"
    | "slide-up"
    | "slide-down"
    | "slide-left"
    | "slide-right";
  transitionDuration?: number; // Thời gian hiệu ứng chuyển đổi (giây)
  xDistance?: number; // Khoảng cách X cho hiệu ứng
  yDistance?: number; // Khoảng cách Y cho hiệu ứng
  fontSize?: number;
  fontWeight?: FontWeight;
  color?: string;
  italic?: boolean;
  underline?: boolean;
  lineThrough?: boolean;
  textAlign?: "left" | "center" | "right";
  loop?: boolean;
}

// Accordion Type

export type AccordionItem = {
  id: string;
  title: string;
  content: string;
};

export type AccordionType = {
  items: AccordionItem[];
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  borderColor?: string;
  borderThickness?: number;
  fontSize?: number;
  fontWeight?: FontWeight;
  isBorderRadiusAuto?: boolean; // Thêm thuộc tính này
};

// Shape Hover Effect

export type FontWeightType =
  | "light"
  | "normal"
  | "medium"
  | "semibold"
  | "bold"
  | "extrabold"
  | "black";
export type TextCaseType = "none" | "uppercase" | "lowercase";

export type ShapeHoverEffectType = {
  shape?: "square" | "rectangle" | "circle";
  backgroundColor?: string;
  hoverBackgroundColor?: string;
  effectDirection?: "horizontal" | "vertical";
  width?: number | "auto";
  height?: number | "auto";

  // Các thuộc tính cho văn bản
  content?: string;
  fontSize?: number;
  fontWeight?: FontWeightType;
  letterSpacing?: number;
  textColor?: string;
  textAlignment?: "left" | "center" | "right";
  textCase?: TextCaseType;
};

// Shape Border Effect

export type ShapeNameType = "circle" | "rectangle" | "triangle";
export type BorderEffectType = "solid" | "dashed" | "dotted";

export type ShapeBorderEffectType = {
  shapeType?: ShapeNameType;
  borderColor?: string;
  borderWidth?: number;
  backgroundColor?: string;
  isTransparent?: boolean;
  padding?: number;
  borderEffect?: BorderEffectType;
  repeatEffect?: boolean;
};

// Link

export type LinkType = {
  label: string;
  type: "page" | "custom";
  pageId?: string;
  link?: string;
  target?: "_self" | "_blank";
  fontSize?: number;
  fontWeight?: "normal" | "bold" | "bolder" | "lighter";
  color?: string;
  hoverColor?: string;
  underline?: boolean;
};

// Menu Toggle

export type AvailableIcons =
  | "FaBars"
  | "FaTimes"
  | "FaHome"
  | "FaUser"
  | "FaCog";

export interface MenuToggleType {
  icon: AvailableIcons;
  iconSize: number;
  padding: number; // Padding được nhập thủ công (pixel)
  borderRadius: number;
  backgroundColor: string;
  hoverBackgroundColor: string;
  borderColor: string;
  borderThickness: number;
  hoverBorderColor?: string;
}

// Empty space

export interface EmptySpaceType {
  borderColor?: string;
  borderThickness?: number;
  borderRadius?: number;
}

// Search

export interface SearchType {
  borderRadius?: number;
  borderThickness?: number;
  borderColor?: string;
  backgroundColor?: string;
  shadow?: string;
  placeholder?: string;
  fontSize?: number;
  dropdownBackgroundColor?: string;
  dropdownTextColor?: string;
  openInNewTab?: boolean; // Thuộc tính để xác định mở trang trong tab mới
  // Thêm các thuộc tính tùy chỉnh khác nếu cần
}

// Keywords

export type KeywordFormatOptions =
  | "uppercase"
  | "lowercase"
  | "capitalize"
  | "none";

export interface KeywordDisplayStyles {
  textColor: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  fontSize: number;
}

export interface KeywordDisplayType {
  pageId: string; // ID của trang được chọn
  format: KeywordFormatOptions;
  styles: Partial<KeywordDisplayStyles>;
}
export type DateFormatOptions =
  | "DD/MM/YYYY HH:mm"
  | "DD/YY/MM hh:mm"
  | "MM-DD-YYYY HH:mm"
  | "dddd, D MMMM YYYY" // Định dạng mặc định mới
  | "dddd, D MMMM YYYY, HH:mm:ss"
  | "custom"; // Thêm 'custom' vào các lựa chọn định dạng

export interface DateDisplayStyles {
  textColor: string;
  fontSize: number;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  fontWeight: "normal" | "bold" | "bolder" | "lighter";
}

export interface DateDisplayType {
  pageId: string; // ID của trang được chọn
  dateType: "createdAt" | "updatedAt";
  format: DateFormatOptions;
  customFormat?: string; // Trường mới để lưu định dạng tùy chỉnh
  styles: Partial<DateDisplayStyles>;
}

export interface ClockType {
  timeFormat?: "12h" | "24h"; // Định dạng thời gian 12 giờ hoặc 24 giờ
  color?: string; // Màu chữ của đồng hồ
  fontSize?: number; // Kích cỡ chữ
  fontWeight?: "normal" | "bold" | "lighter"; // Độ đậm của chữ
}

export interface MapEmbedType {
  query: string; // Địa điểm hoặc tọa độ
  zoom?: string; // Mức zoom của bản đồ (ví dụ: "14")
  maptype?: "roadmap" | "satellite"; // Loại bản đồ: chỉ còn 'roadmap' và 'satellite'
  language?: string; // Ngôn ngữ hiển thị (mặc định: "vi")
  region?: string; // Khu vực hiển thị (mặc định: "VN")
  borderRadius?: number;
  borderThickness?: number;
  borderColor?: string;
  height?: number;
}

export type ObjectFitType =
  | "cover"
  | "contain"
  | "fill"
  | "scale-down"
  | "none";

export type SlideshowItem = {
  id: string;
  src?: string;
  hashName?: string;
  linkType: "page" | "custom" | null;
  pageId?: string;
  link?: string;
  target?: "_self" | "_blank";
  width?: number; // Chiều rộng ảnh (px)
  height?: number; // Chiều cao ảnh (px)
  objectFit?: ObjectFitType; // Kiểu hiển thị ảnh
};

export type SlideshowType = {
  showButtons: boolean;
  displayDuration: number; // Thời gian hiển thị mỗi ảnh (ms)
  transitionEffect: "slide" | "fade"; // Hiệu ứng chuyển tiếp
  slideshowItems: SlideshowItem[];
};

export type PostListType = {
  selectedPageIds: string[];
  defaultDisplayCount: number;
  columns: number | "auto";
  rows: number | "auto";
  borderColor: string; // Hex color code
  backgroundColor: string; // Hex color code
  shadowClass: string; // Tailwind CSS shadow class
  borderRadius: number; // in px
  customHeight: number; // in px
  customWidth: number; // in px
  sortOrder: "newest" | "oldest";
  filterKeywords: string[];
  displayImage: boolean;
  displayTitle: boolean;
  displayDescription: boolean;
};

export type MenuItem = {
  id: string;
  label: string;
  link?: string;
  pageId?: string;
  type: "page" | "custom" | "section";
  target: "_self" | "_blank";
  sectionId?: string;
  menuItemHoverBackgroundColor?: string; // Thêm thuộc tính này
};

export type MenuType = {
  orientation?: "horizontal" | "vertical";
  menuItems?: MenuItem[];
  menuTextColor?: string;
  menuHoverColor?: string;
  menuFontSize?: number;
  menuFontWeight?: "normal" | "bold" | "bolder" | "lighter";
  menuItemSpacing?: number; // Cho phép bất kỳ giá trị số nào
  headerBackgroundColor?: string; // Thêm thuộc tính này
  menuAlignment?: "left" | "center" | "right"; // Thêm thuộc tính này
  menuPadding?: number; // Thêm thuộc tính này, giá trị là padding trong px
};

export type HeaderType = {
  logoText?: string;
  logoColor?: string;
  menuItems?: MenuItem[];
  headerBackgroundColor?: string;
  menuTextColor?: string;
  menuHoverColor?: string;
  menuFontSize?: number;
  menuFontWeight?: "normal" | "bold" | "bolder" | "lighter";
};

export type ReuseComponent = {
  id: number;
  documentId: string;
  name: string;
  config: ComponentType;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  description: string | null;
  is_deleted: boolean;
};

export interface IframeType {
  url: string;
  borderRadius?: number;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderThickness?: number;
  borderColor?: string;
}

export type YouTubeEmbedType = IframeType;

export interface AudioType {
  hashName: string;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderRadius?: number;
  borderColor?: string;
  borderThickness?: number;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  priority?: boolean;
}

export type ObjectFit = "fill" | "contain" | "cover" | "none" | "scale-down";

export interface VideoType {
  src?: string;
  hashName?: string;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderRadius?: number;
  borderColor?: string;
  borderThickness?: number;
  objectFit?: ObjectFit;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  priority?: boolean;
}

export type ImageType = {
  src?: string;
  hashName?: string;
  alt?: string | null;
  objectFit?: ObjectFit;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderColor?: string;
  borderThickness?: number;
  priority?: boolean;
  borderRadius?: number;
  hoverBackgroundColor?: string;
  backgroundColor?: string;
};

export type LineType = {
  lineThickness?: number;
  subtype?: Property.BorderTopStyle | undefined;
  backgroundColor?: string;
};

export type BorderRadiusValue = {
  value: number;
  unit: "px" | "%";
};

export type BorderRadiusCorner =
  | "topLeft"
  | "topRight"
  | "bottomRight"
  | "bottomLeft";

export type ShapeType = {
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  backgroundColor?: string;
  backgroundOpacity?: number;
  hoverEnabled?: boolean; // Thêm thuộc tính bật/tắt hover
  hoverColor?: string;
  hoverOpacity?: number;
  borderColor?: string; // Thêm thuộc tính màu viền
  borderWidth?: number; // Thêm thuộc tính độ dày viền
  borderRadius?: {
    topLeft: BorderRadiusValue;
    topRight: BorderRadiusValue;
    bottomRight: BorderRadiusValue;
    bottomLeft: BorderRadiusValue;
  };
};

export type ToggleableFormattingStyle = "italic" | "underline" | "lineThrough"; // Đã loại bỏ "bold"
// types/layout.ts
export type TextType = {
  textType?: "paragraph" | "heading";
  headingLevel?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  content?: string;
  fontSize?: number;
  textColor?: string;
  backgroundColor?: string; // Đảm bảo có thể nhận 'transparent'
  fontWeight?:
    | "light"
    | "normal"
    | "medium"
    | "semibold"
    | "bold"
    | "extrabold"
    | "black"; // Thêm thuộc tính fontWeight
  textStyles?: ToggleableFormattingStyle[];
  textAlignment?: "left" | "center" | "right" | "justify"; // Thuộc tính căn lề
  paragraphSpacing?: "none" | "small" | "medium" | "large"; // Thuộc tính khoảng cách đoạn văn
  textCase?: "uppercase" | "lowercase" | "none"; // Thuộc tính viết hoa/viết thường
  lineHeight?: number; // Thuộc tính khoảng cách dòng
  letterSpacing?: number; // Thuộc tính khoảng cách giữa các chữ cái (px)
};

export type ButtonType = {
  content?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  customWidth?: number | "auto";
  customHeight?: number | "auto";
  borderColor?: string;
  borderThickness?: number;
  hoverBackgroundColor?: string;
  fontSize?: number; //
  fontWeight?: FontWeight;
};

export type FlowActionType =
  | "none"
  | "openPage"
  | "sendEmail"
  | "makeCall"
  | "hide"
  | "show"
  | "goSection";

export type FlowTriggerType =
  | "onClick"
  | "onDoubleClick"
  | "onHover"
  | "onLeave"
  | "none";

export type FlowAction = {
  actionType: FlowActionType;
  emailAddress?: string;
  phoneNumber?: string | number;
  openInNewTab?: boolean;
  url?: string;
  pageId?: string;
  targetComponentIds?: string[];
  sectionId?: string;
  urlOption?: "selectPage" | "customUrl";
};

export type FlowType = {
  triggerType: FlowTriggerType;
  actions: FlowAction[];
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

export type EffectType = {
  appearEffect?: EffectList;
  hoverEffect?: EffectList;
  clickEffect?: EffectList;
  hideEffect?: EffectList;
  hiddenByDefault?: boolean;
  isVisibleOnScroll?: boolean;
  rotation?: number;
};

export type DataSEO = {
  title?: string;
  description?: string;
  content?: string;
  path?: string;
  siteName?: string;
  keywords?: string; // Comma-separated keywords
  hasThumbnail?: boolean; // Indicates if a thumbnail image is present
  hasFavicon?: boolean; // Indicates if a favicon is present
  domain?: string | null;
  isIndexable?: boolean;
};

export interface ComponentOption {
  value: string;
  label: string;
}
