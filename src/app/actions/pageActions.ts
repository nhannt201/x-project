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
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { PageSettings } from "@/types/settings";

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
    project: projectId,
    config: {
      title,
      path: toSlug(title) + "-" + generateRandomString(),
      ...DEFAULT_PAGE_CONFIG,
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
  data: { config: PageSettings },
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
      config: {
        path: {
          $eq: customPath,
        },
      },
      project: {
        documentId: projectId,
      },
    },
  });

  const exists = !isEmpty(page.data);
  return { exists, customPath };
}
