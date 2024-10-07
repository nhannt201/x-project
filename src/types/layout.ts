import { Layout } from "react-grid-layout";
export type ComponentType = {
  type: string;
  content: string;
  fontSize?: number;
  backgroundColor?: string;
  isLocked?: boolean;
  textColor?: string;
} & Layout;
