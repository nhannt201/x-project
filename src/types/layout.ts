import { Layout } from "react-grid-layout";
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
  src?: string; // Dành cho hình ảnh
  borderRadius?: number; // Dành cho hình tròn hoặc góc bo
  customWidth?: number;
  customHeight?: number;
  objectFit?: string;
  lineThickness?: number;

  // Cho component list
  listType?: "unordered" | "ordered";
  listItems?: string[];

  // Cho component table
  tableName?: string;
  headers?: string[];
  tableData?: string[][];

  // For Form component
  formTitle?: string;
  apiUrl?: string;
  apiKey?: string;
  formFields?: {
    label: string;
    name: string;
    type: string;
    options?: string[];
    defaultValue?: string;
    placeholder?: string;
  }[];

  // Cho component social-media
  socialLinks?: { platform: string; url: string; icon?: string }[];

  // Cho component dropdown
  dropdownOptions?: string[];
  selectedOption?: string;

  [key: string]: unknown; // Cho phép thêm các thuộc tính tùy chỉnh
} & Layout;
