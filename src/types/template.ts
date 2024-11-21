export interface Template {
  id: number;
  name: string;
  imageUrl: string;
  previewUrl: string;
}

export interface TemplateSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: Template[];
  selectedTemplateId?: number;
  onSelectTemplate: (template: Template) => void;
}
