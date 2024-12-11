import { getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import EditorWrapper from "@/ui/Editor/EditorWrapper";
import { getMyMedia, getThumbnailPage } from "@/actions/mediaActions";
import { getGroupComponent } from "@/actions/componentActions";
import { encryptHook } from "@/utils/clientEncryption";
import { getPublicKey } from "@/actions/rsaActions";
import { createProjectValues } from "@/utils/createProjectValues";

// export const experimental_ppr = true;

async function Editor({
  params,
}: {
  params: Promise<{ pageId: string; projectId: string }>;
}) {
  const { pageId, projectId } = await params;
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

  const userMedia = await getMyMedia();

  const reuseComponents = await getGroupComponent();

  const thumbnail = await getThumbnailPage(projectId, pageId);

  const value = createProjectValues(
    project.data,
    { projectId, pageId },
    userMedia,
    reuseComponents,
    thumbnail,
  );

  const publicKey = await getPublicKey();

  const dataEncoded = encryptHook(JSON.stringify(value), btoa(publicKey));
  return (
    <Suspense fallback={<EditorPageSkeleton />}>
      <EditorWrapper value={dataEncoded} />
    </Suspense>
  );
}

export default Editor;
