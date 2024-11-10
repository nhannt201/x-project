"use server";

import { createPage, getPage, updatePage } from "@/services/pageServices";

import { LayoutResponsive } from "@/types/layout";
import { updateProject, getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import { generateRandomString, toSlug } from "@/utils/projectUltils";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { PageSettings } from "@/types/settings";
import { uploadFileStrapi } from "@/services/uploadService";
import _reduce from "lodash/reduce";
import _isEmpty from "lodash/isEmpty";
import { isValidCustomPath, isValidKeywordPath } from "@/utils/layoutUtils";

export async function duplicatePageAction({
  projectId,
  title,
  pageId,
}: {
  projectId: string;
  title: string;
  pageId: string;
}) {
  const currentPage = await getPage(pageId);
  const { data, config } = currentPage.data;
  const page = await createPage({
    project: projectId,
    config: {
      ...config,
      title,
      path: toSlug(title) + "-" + generateRandomString(),
    },
    data,
  });

  const projectData = await getProject(projectId, { populate: "page_layouts" });
  const listPageId = projectData.data.page_layouts.map(
    (p: Page) => p.documentId,
  );
  const { documentId: newPageId } = page.data;

  await updateProject(projectId, {
    page_layouts: {
      connect: [newPageId, ...listPageId],
    },
  });

  return {
    status: true,
    message: "Đã tạo trang mới thành công!",
    data: page.data,
  };
}

export async function createPageAction({
  projectId,
  title,
}: {
  projectId: string;
  title: string;
}) {
  const page = await createPage({
    project: projectId,
    config: {
      ...DEFAULT_PAGE_CONFIG,
      title,
      path: toSlug(title) + "-" + generateRandomString(),
    },
    data: {
      lg: [],
      sm: [],
      xs: [],
    },
  });

  const projectData = await getProject(projectId, { populate: "page_layouts" });
  const listPageId = projectData.data.page_layouts.map(
    (p: Page) => p.documentId,
  );
  const { documentId: newPageId } = page.data;

  await updateProject(projectId, {
    page_layouts: {
      connect: [newPageId, ...listPageId],
    },
  });

  return {
    status: true,
    message: "Đã tạo trang mới thành công!",
    data: page.data,
  };
}

async function savePageConfigAction(
  pageId: string,
  projectId: string,
  data: { config: PageSettings },
) {
  if (
    !isValidKeywordPath(data.config.path) ||
    !isValidCustomPath(data.config.path)
  ) {
    return { status: false };
  }

  await updatePage(pageId, projectId, data);
  return { status: true };
}

export async function deletePageAction({
  projectId,
  pageId,
}: {
  pageId: string;
  projectId: string;
}) {
  await updatePage(pageId, projectId, { is_deleted: true });

  const projectData = await getProject(projectId, { populate: "page_layouts" });
  const listPageId = projectData.data.page_layouts.map(
    (p: Page) => p.documentId,
  );

  await updateProject(projectId, {
    page_layouts: listPageId.filter((p: string) => p !== pageId),
  });

  return { status: true, message: "Đã xóa trang hoàn tất!" };
}

export async function saveComponentsAction(
  pageId: string,
  projectId: string,
  data: { data: LayoutResponsive },
) {
  await updatePage(pageId, projectId, data);
  return { status: true, message: "Đã lưu các components!" };
}

export async function publishPageAction(
  pageId: string,
  projectId: string,
  status: boolean,
) {
  if (status) {
    await updatePage(
      pageId,
      projectId,
      { is_published: true, is_draft: false },
      "published",
    );
  } else {
    const objectUpdate = { is_published: false, is_draft: true };
    await updatePage(pageId, projectId, objectUpdate, "published");
    await updatePage(pageId, projectId, objectUpdate, "draft");
  }
  await updateProject(projectId, { is_published: true });

  return { status: true, message: "Đã cập nhật trang!" };
}

async function saveThumbnailAction(
  fileList: { file: File; type: "thumbnail" | "avatar" }[],
  indexId: string | number,
) {
  const responses = await Promise.all(
    fileList.map(async ({ file, type }) => {
      const data = await uploadFileStrapi(
        file,
        "api::page-layout.page-layout",
        indexId.toString(),
        type,
      );
      return {
        url: data[0].url,
        type,
      };
    }),
  );

  const result = _reduce(
    responses,
    (acc, { type, url }) => {
      acc[`${type}Url`] = url;
      return acc;
    },
    {} as { [key: string]: string },
  );

  return { status: true, result };
}

export async function saveThumbnailAndConfigAction({
  fileList,
  indexId,
  settings,
  projectId,
  pageId,
}: {
  fileList: { file: File; type: "thumbnail" | "avatar" }[];
  indexId: number;
  settings: PageSettings;
  projectId: string;
  pageId: string;
}) {
  if (_isEmpty(fileList)) {
    await savePageConfigAction(pageId, projectId, {
      config: settings,
    });
    return;
  }
  const data = await saveThumbnailAction(fileList, indexId);
  await savePageConfigAction(pageId, projectId, {
    config: {
      ...settings,
      ...data.result,
    },
  });
}
