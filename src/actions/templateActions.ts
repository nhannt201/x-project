import { getTemplates } from "@/services/templateServices";
import { TemplateResponseData } from "@/types/template";

export async function getTemplateById(
  id: string | null | undefined,
): Promise<TemplateResponseData | undefined> {
  if (id === null) return undefined;

  const templates = await getTemplates();
  return (templates.data || []).find((template) => template.documentId === id);
}

export async function getTemplateByPath(
  path: string,
): Promise<TemplateResponseData | undefined> {
  const templates = await getTemplates();
  return (templates.data ?? []).find((template) => template.path === path);
}
