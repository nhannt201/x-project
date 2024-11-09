import { getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import EditorPage from "@/ui/Editor/EditorPage";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getUserBasics } from "@/services/userServices";

export const experimental_ppr = true;

async function Editor({
  params,
}: {
  params: { pageId: string; projectId: string };
}) {
  const { pageId, projectId } = await params;
  await getUserBasics();
  const project = await getProject(projectId, {
    populate: {
      page_layouts: true,
      // page_layouts: {
      //   populate: ["avatar", "thumbnail"],
      // },
      default_page: true,
      cover: true,
      favicon: true,
    },
  });

  const { page_layouts } = project.data;
  const listPageIds = page_layouts.map((p: Page) => p.documentId);
  if (!listPageIds.includes(pageId)) {
    notFound();
  }

  return (
    <Suspense fallback={<EditorPageSkeleton />}>
      <EditorPage projectData={project.data} />
    </Suspense>
  );
}

export default Editor;
