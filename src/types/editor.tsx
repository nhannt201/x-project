export type ActiveEditorTab = "pageList" | "components" | "media" | null;
export type ViewType = "desktop" | "tablet" | "mobile";

export type ContextMenuState = {
  mouseX: number;
  mouseY: number;
  componentId: string | null;
} | null;
