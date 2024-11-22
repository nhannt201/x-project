import { ComponentData } from "@/types/layout";
import { PageOption } from "@/types/page";

export type ActiveEditorTab =
  | "pageList"
  | "components"
  | "media"
  | "pexels"
  | null;
export type ViewType = "desktop" | "tablet" | "mobile";

export type ContextMenuState = {
  mouseX: number;
  mouseY: number;
  componentId: string | null;
} | null;

export type EditorComponentProps = {
  data: ComponentData;
  updateData: (newProps: Partial<ComponentData>) => void;
  pageOptions?: PageOption[];
};

export type RenderComponentProps = {
  data: ComponentData;
  baseCDNUrl?: string;
  isEditMode?: boolean;
  isMobile?: boolean;
  isTablet?: boolean;
  pageOptions?: PageOption[];
  isPreview?: boolean;
};
