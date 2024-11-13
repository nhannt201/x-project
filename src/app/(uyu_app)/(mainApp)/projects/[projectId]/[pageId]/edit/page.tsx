import { getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getUserBasics } from "@/services/userServices";
import EditorWrapper from "@/ui/Editor/EditorWrapper";

export const experimental_ppr = true;

async function Editor({
  params,
}: {
  params: Promise<{ pageId: string; projectId: string }>;
}) {
  const { pageId, projectId } = await params;
  await getUserBasics();
  const project = await getProject(projectId, {
    populate: {
      page_layouts: {
        populate: ["avatar", "thumbnail"],
      },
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
      <EditorWrapper
        projectData={project.data}
        dataId={{ projectId, pageId }}
      />
    </Suspense>
  );
}

export default Editor;
