import { ComponentData } from "@/types/layout";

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
};

export type RenderComponentProps = {
  data: ComponentData;
  baseCDNUrl?: string;
  isEditMode?: boolean;
};
