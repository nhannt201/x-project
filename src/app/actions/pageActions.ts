"use server";

import { createPage, getPages, updatePage } from "@/services/pageServices";

import isEmpty from "lodash/isEmpty";
import { isValidCustomPath } from "@/utils/layoutUtils";
import { ComponentType } from "@/types/layout";
import { updateProject } from "@/services/projectService";

// export const DEFAULT_SETTINGS: Settings = {
//   template: "none",
//   autoWidth: false,
//   layoutColor: "#ffffff",
//   layoutWidth: 1280,
//   layoutHeight: 1024,

//   category: {
//     id: "",
//     name: "",
//     color: "#000000",
//   },
//   pageCustomPath: "",
//   pageDescription: "",
//   pageBackgroundColor: "#e5e7eb",
// };

export async function createPageAction(
  projectId: string,
  title: string,
  path: string,
  project: string
) {
  const page = await createPage({
    title,
    path,
    project,
    config: {},
    data: [],
  });
  const { documentId: pageId } = page.data;

  await updateProject(projectId, {
    page_layouts: [pageId],
    default_page: pageId,
  });

  return { status: true, message: "Đã tạo trang mới thành công!" };
}

export async function savePageConfigAction(
  pageId: string,
  data: { title: string; description: string; path: string; config: object }
) {
  await updatePage(pageId, data);
  return { status: true, message: "Cập nhật cấu hình trang hoàn tất!" };
}

export async function saveComponentsAction(
  pageId: string,
  data: { data: ComponentType[] }
) {
  await updatePage(pageId, data);
  return { status: true, message: "Đã lưu các components!" };
}

export async function checkCustomPathAction(
  projectId: string,
  customPath: string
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
