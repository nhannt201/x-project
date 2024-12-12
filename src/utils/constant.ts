import { ProjectConfig } from "@/types/project";
import { PlanUpgradeResponse } from "@/types/user";
import { PageSettings } from "@/types/settings";
import { ComponentInitType } from "@/types/layout";
import {
  FiFileText,
  FiImage,
  FiMusic,
  FiSquare,
  FiVideo,
} from "react-icons/fi";
import { SiGooglemaps } from "react-icons/si";
import { FaLink, FaRegClock } from "react-icons/fa";
import { CiCalendarDate } from "react-icons/ci";
import { FaTags } from "react-icons/fa";
import {
  TfiLayoutAccordionMerged,
  TfiLayoutSidebarNone,
} from "react-icons/tfi";
import { FiSearch } from "react-icons/fi";
import { LuShapes } from "react-icons/lu";
import { MdLineWeight, MdTouchApp, MdWebAsset } from "react-icons/md";
import { FaYoutube } from "react-icons/fa";
import { TbListDetails } from "react-icons/tb";
import { TbSlideshow } from "react-icons/tb";
import { IoMenu } from "react-icons/io5";
import { FaBars } from "react-icons/fa6";
import { CgBorderRight } from "react-icons/cg";
import { OutputData } from "@editorjs/editorjs";
import { LiaEditSolid } from "react-icons/lia";
import { RiRepeatLine } from "react-icons/ri";

export const DEFAULT_PAGE_CONFIG: PageSettings = {
  title: "Trang chủ",
  description: "",
  path: "trang-chu",
  backgroundColor: "#ffffff",
  heightDesktop: 1811,
  heightTablet: 1300,
  heightMobile: 960,
  hideSEO: false,
  margins: {
    mobile: {
      top: 10,
      right: 10,
      bottom: 10,
      left: 10,
    },
    tablet: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20,
    },
    desktop: {
      top: 25,
      right: 50,
      bottom: 25,
      left: 50,
    },
  },
  grids: {
    mobile: {
      rows: 10,
      cols: 10,
    },
    tablet: {
      rows: 10,
      cols: 10,
    },
    desktop: {
      rows: 10,
      cols: 10,
    },
  },
};

export const DEFAULT_PROJECT_CONFIG: ProjectConfig = {
  restrict_to_custom_domain: false,
  is_show_search_engine: true,
  is_show_site_name_in_title: false,
};

export const DEFAULT_LG_WIDTH = 1280;
export const DEFAULT_SM_WIDTH = 770;
export const DEFAULT_XS_WIDTH = 320;

export const DEFAULT_COLS = 120;
export const DEFAULT_ROWS_HEIGHT = 3;

export const DEFAULT_STEP_SCALE = 10;

export const LIST_FONTS = [
  { label: "Alegreya", value: "Alegreya" },
  { label: "Arimo", value: "Arimo" },
  { label: "Inter", value: "Inter" },
  { label: "Itim", value: "Itim" },
  { label: "Josefin Sans", value: "Josefin_Sans" },
  { label: "Merriweather Sans", value: "Merriweather_Sans" },
  { label: "Montserrat", value: "Montserrat" },
  { label: "Mulish", value: "Mulish" },
  { label: "Noto Sans", value: "Noto_Sans" },
  { label: "Nunito", value: "Nunito" },
  { label: "Nunito Sans", value: "Nunito_Sans" },
  { label: "Open Sans", value: "Open_Sans" },
  { label: "Oswald", value: "Oswald" },
  { label: "Playfair Display", value: "Playfair_Display" },
  { label: "Quicksand", value: "Quicksand" },
  { label: "Raleway", value: "Raleway" },
  { label: "Roboto Condensed", value: "Roboto_Condensed" },
  { label: "Roboto Mono", value: "Roboto_Mono" },
  { label: "Source Code Pro", value: "Source_Code_Pro" },
];

export const NOT_ALLOWED_DOMAINS: string[] = [
  ".tk",
  ".ml",
  ".ga",
  ".cf",
  ".gq",
  ".cc",
  ".cu.cc",
  ".co.nf",
  ".com.co",
  ".com.nf",
  ".com.af",
  ".org.co",
  ".org.nf",
  ".net.co",
  ".net.nf",
  ".eu.org",
  ".uk.to",
  ".rocks",
  ".top",
  ".store",
  ".fun",
  ".vip",
  ".win",
  ".icu",
];

export const WEB_TYPES = {
  websiteType: "Kiểu trang",
  websiteTypes: {
    article: "Bài viết hoặc tin tức",
    website: "Tổng quát",
    blog: "Bài viết blog",
    profile: "Cá nhân",
  },
};

// Danh sách các định dạng tệp được phép
export const allowedFileTypes = [
  "image/png",
  "image/jpeg",
  "image/x-icon",
  "video/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
];

export const allowedExtensions = [
  ".png",
  ".jpg",
  ".jpeg",
  ".ico",
  ".mp4",
  ".mp3",
  ".wav",
  ".ogg",
];

export const MAX_BODY_UPLOAD = 100; // 100MB
export const MAX_FILE_SIZE_UPLOAD = 20; // 100MB

export const DEFAULT_FREE_PLAN: PlanUpgradeResponse = {
  code: "free",
  name: "Miễn phí",
  can_renewal: false,
  priceMonthly: 0,
  features: {
    freeDomain: true, // Di chuyển lên đầu
    uyuSubdomain: true, // Tên miền phụ .uyu.vn
    unlimitedBandwidth: true, // Không giới hạn băng thông
    storage: 50, // MB
    componentLimit: 20,
    maxWebsites: 1,
    exportMedia: true,
    basicComponents: true,
    advancedComponents: false,
    componentReuse: false,
    pages: 10,
    seoTools: false, // Không hỗ trợ SEO
    noAds: false,
    advancedFeatures: false,
    previewFeatures: false,
  },
};

export const DEFAULT_EXPIRES_IN = 3600; // 1h

export const MIN_LAYOUT_HEIGHT = 0;
export const MAX_LAYOUT_HEIGHT = 20000;

export const defaultDataEditorJS: OutputData = {
  blocks: [
    {
      type: "header",
      data: {
        text: "Tiêu đề Mặc định",
        level: 2,
      },
    },
    {
      type: "paragraph",
      data: {
        text: "Đây là một đoạn văn bản mẫu để hiển thị khi không có dữ liệu nào được cung cấp.",
      },
    },
  ],
};

// Tách các nhóm component ra thành mảng riêng
export const basicComponents: ComponentInitType[] = [
  {
    type: "text",
    name: "Văn bản",
    data: {
      content: "Văn bản mới",
    },
    icon: FiFileText,
    width: 3,
    height: 2,
  },
  {
    type: "editorJS",
    name: "Soạn văn bản",
    data: defaultDataEditorJS,
    icon: LiaEditSolid,
    width: 3,
    height: 2,
  },
  {
    type: "button",
    name: "Nút bấm",
    data: {
      content: "Nút mới",
      hoverBackgroundColor: "#3D3D3D",
    },
    icon: FiSquare,
    width: 3,
    height: 2,
  },
  {
    type: "shape",
    name: "Hình dạng",
    data: {
      backgroundColor: "#000",
    },
    icon: LuShapes,
    width: 3,
    height: 3,
  },
  {
    type: "emptySpace",
    name: "Vùng trống",
    data: {},
    icon: TfiLayoutSidebarNone,
    width: 3,
    height: 3,
  },
  {
    type: "image",
    name: "Hình ảnh",
    data: { borderColor: "#fff" },
    icon: FiImage,
    width: 4,
    height: 3,
  },
  {
    type: "line",
    name: "Đường kẻ",
    data: {},
    icon: MdLineWeight,
    width: 3,
    height: 1,
  },
  {
    type: "video",
    name: "Đoạn phim",
    data: { borderColor: "#fff" },
    icon: FiVideo,
    width: 4,
    height: 10,
  },
  {
    type: "audio",
    name: "Đoạn nhạc",
    data: { borderColor: "#fff" },
    icon: FiMusic,
    width: 4,
    height: 3,
  },
  {
    type: "youtube",
    name: "Youtube",
    data: {},
    icon: FaYoutube,
    width: 4,
    height: 3,
  },
  {
    type: "googleMaps",
    name: "Bản đồ",
    data: {},
    icon: SiGooglemaps,
    width: 4,
    height: 3,
  },
  {
    type: "clock",
    name: "Đồng hồ",
    data: {},
    icon: FaRegClock,
    width: 4,
    height: 3,
  },
  {
    type: "linkType",
    name: "Đường liên kết",
    data: {},
    icon: FaLink,
    width: 3,
    height: 2,
  },
  {
    type: "iframe",
    name: "Nhúng",
    data: { borderColor: "#fff" },
    icon: MdWebAsset,
    width: 4,
    height: 3,
  },
  {
    type: "header",
    name: "Thanh tiêu đề",
    data: {},
    icon: MdWebAsset,
    width: 4,
    height: 3,
  },
  {
    type: "menuItems",
    name: "Danh sách menu",
    data: {},
    icon: IoMenu,
    width: 4,
    height: 3,
  },
  {
    type: "menuToggle",
    name: "Nút chuyển đổi menu",
    data: {},
    icon: FaBars,
    width: 4,
    height: 3,
  },
  {
    type: "postList",
    name: "Danh sách bài viết",
    data: {},
    icon: TbListDetails,
    width: 4,
    height: 3,
  },
  {
    type: "postDate",
    name: "Ngày đăng/Cập nhật",
    data: {},
    icon: CiCalendarDate,
    width: 3,
    height: 2,
  },
  {
    type: "postKeywords",
    name: "Thẻ/Từ khóa",
    data: {},
    icon: FaTags,
    width: 3,
    height: 2,
  },
  {
    type: "slideShow",
    name: "Trình chiếu ảnh",
    data: {},
    icon: TbSlideshow,
    width: 6,
    height: 8,
  },
  {
    type: "searchBar",
    name: "Thanh tìm kiếm",
    data: {},
    icon: FiSearch,
    width: 4,
    height: 2,
  },
  {
    type: "accordion",
    name: "Accordion - Đàn xếp",
    data: {},
    icon: TfiLayoutAccordionMerged,
    width: 4,
    height: 2,
  },
];

export const advancedComponents: ComponentInitType[] = [
  {
    type: "shapeBorderEffect",
    name: "Shape - Hiệu ứng viền",
    data: {},
    icon: CgBorderRight,
    width: 4,
    height: 2,
  },
  {
    type: "shapeHoverEffect",
    name: "Shape - Hiệu ứng chạm",
    data: {},
    icon: MdTouchApp,
    width: 4,
    height: 2,
  },
  {
    type: "textRotator",
    name: "Text - Danh sách lặp lại",
    data: {},
    icon: RiRepeatLine,
    width: 4,
    height: 2,
  },
  {
    type: "imageRotator",
    name: "Ảnh - Danh sách lặp lại",
    data: {},
    icon: RiRepeatLine,
    width: 4,
    height: 2,
  },
];

export const advancedTypes = [...advancedComponents.map((c) => c.type)];

export const NONE_COMPS = ["group"];

export const shadowOptions = [
  { value: "shadow-sm", label: "Đổ bóng nhỏ" },
  { value: "shadow", label: "Đổ bóng mặc định" },
  { value: "shadow-md", label: "Đổ bóng trung bình" },
  { value: "shadow-lg", label: "Đổ bóng lớn" },
  { value: "shadow-xl", label: "Đổ bóng rất lớn" },
  { value: "shadow-2xl", label: "Đổ bóng 2x lớn" },
  { value: "shadow-inner", label: "Đổ bóng bên trong" },
  { value: "shadow-none", label: "Không có đổ bóng" },
];
