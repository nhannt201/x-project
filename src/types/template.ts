import { LayoutResponsive } from "@/types/layout";
import { PageSettings } from "@/types/settings";

export interface TemplateResponseData {
  id: number;
  documentId: string;
  type: string;
  data: LayoutResponsive;
  config: PageSettings;
  name: string;
  path: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  imageUrl: string;
}

export interface Template {
  id: string;
  name: string;
  imageUrl: string;
  path: string;
  type: string;
}

export interface TemplateSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: Template[];
  selectedTemplateId?: string;
  onSelectTemplate: (template: Template) => void;
}
