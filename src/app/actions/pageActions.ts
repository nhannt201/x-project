"use server";

import {
  createPage,
  getPage,
  getPages,
  updatePage,
} from "@/services/pageServices";

import isEmpty from "lodash/isEmpty";
import { isValidCustomPath } from "@/utils/layoutUtils";
import { LayoutResponsive } from "@/types/layout";
import { updateProject, getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import { generateRandomString, toSlug } from "@/utils/projectUltils";
import { DEFAULT_CONFIG } from "@/utils/constant";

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
  const { description, data, config } = currentPage.data;
  const page = await createPage({
    title,
    description,
    path: toSlug(title) + "-" + generateRandomString(),
    project: projectId,
    config,
    data,
  });

  const projectData = await getProject(projectId, { populate: "page_layouts" });
  const listPageId = projectData.data.page_layouts.map(
    (p: Page) => p.documentId,
  );
  const { documentId: newPageId } = page.data;

  await updateProject(projectId, {
    page_layouts: [newPageId, ...listPageId],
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
    title,
    path: toSlug(title) + "-" + generateRandomString(),
    project: projectId,
    config: DEFAULT_CONFIG,
    data: {
      lg: [],
      sm: [],
      xs: [],
    },
    description: "",
  });

  const projectData = await getProject(projectId, { populate: "page_layouts" });
  const listPageId = projectData.data.page_layouts.map(
    (p: Page) => p.documentId,
  );
  const { documentId: newPageId } = page.data;

  await updateProject(projectId, {
    page_layouts: [newPageId, ...listPageId],
  });

  return {
    status: true,
    message: "Đã tạo trang mới thành công!",
    data: page.data,
  };
}

export async function savePageConfigAction(
  pageId: string,
  projectId: string,
  data: { title: string; description: string; path: string; config: object },
) {
  await updatePage(pageId, projectId, data);
  return { status: true, message: "Cập nhật cấu hình trang hoàn tất!" };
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

export async function checkCustomPathAction(
  projectId: string,
  customPath: string,
) {
  if (!isValidCustomPath(customPath)) {
    return { exists: false, customPath };
  }

  const page = await getPages({
    filters: {
      path: {
        $eq: customPath,
      },
      project: {
        documentId: projectId,
      },
    },
  });

  const exists = !isEmpty(page.data);
  return { exists, customPath };
}
