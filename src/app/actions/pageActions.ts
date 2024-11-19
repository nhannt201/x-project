"use server";

import { createPage, getPage, updatePage } from "@/services/pageServices";

import { LayoutResponsive } from "@/types/layout";
import { updateProject, getProject } from "@/services/projectService";
import { Page } from "@/types/page";
import { generateRandomString, toSlug } from "@/utils/projectUltils";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { PageSettings } from "@/types/settings";
import { uploadFileStrapi } from "@/services/uploadService";
import _isEmpty from "lodash/isEmpty";
import { isValidCustomPath, isValidKeywordPath } from "@/utils/layoutUtils";
import { publishMediaOnPage } from "@/app/actions/mediaActions";

import { Project } from "@/types/project";

export async function duplicatePageAction({
  projectId,
  title,
  pageId,
}: {
  projectId: string;
  title: string;
  pageId: string;
}) {
  //todo: check dung page cua minh.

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
  //todo: check dung project cua minh.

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
  //todo: check dung page cua minh.
  if (
    !isValidKeywordPath(data.config.path) ||
    !isValidCustomPath(data.config.path)
  ) {
    return { status: false };
  }

  await updatePage(pageId, projectId, data);
  return { status: true };
}

async function getListPages(projectDocId: string) {
  const projectResponse = await getProject(projectDocId, {
    populate: {
      page_layouts: {
        populate: {
          published_media: true,
        },
      },
    },
  });
  if (!projectResponse) {
    throw new Error(`Không tìm thấy dữ liệu cho web với ID: ${projectDocId}`);
  }
  const { page_layouts = [] } = projectResponse.data as Project;
  return page_layouts;
}

export async function deletePageAction({
  projectId,
  pageId,
}: {
  pageId: string;
  projectId: string;
}) {
  const pageLists = await getListPages(projectId);
  const listPageId = pageLists.map((p: Page) => p.documentId);

  await updatePage(pageId, projectId, {
    is_deleted: true,
    is_published: false,
  });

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
  //todo: check dung page cua minh.
  await updatePage(pageId, projectId, data);
  return { status: true, message: "Đã lưu các components!" };
}

export async function publishPageAction(
  pageId: string,
  projectId: string,
  status: boolean,
) {
  try {
    // todo: kiểm tra quyền sở hữu của trang (page).

    const params = {
      populate: { published_media: true, thumbnail: true, avatar: true },
    };

    // Lấy dữ liệu của trang
    const pageData = await getPage(pageId, params);
    if (!pageData) {
      throw new Error(`Không tìm thấy dữ liệu cho trang với ID: ${pageId}`);
    }

    if (status) {
      // Xuất bản media liên quan đến trang
      const mediaPublishedIds = await publishMediaOnPage(pageData.data);

      // Cập nhật trạng thái của trang
      await updatePage(
        pageId,
        projectId,
        {
          is_published: true,
          is_draft: false,
          published_media: mediaPublishedIds,
        },
        "published",
      );
    } else {
      const objectUpdate = {
        is_published: false,
        is_draft: true,
        published_media: [],
      };

      // Để người dùng tự chủ trong quản lý media, không auto.
      // Gỡ xuất bản media liên quan đến trang
      // await unPublishMediaOnPage(
      //   pageData.data.published_media,
      //   // Lấy media xuất bản của trang khác để so sánh chuyển media cũ sang private nếu không trang nào dùng.
      //   pageLayouts.filter((p) => p.documentId !== pageId),
      // );

      // Cập nhật trạng thái của trang
      await updatePage(pageId, projectId, objectUpdate, "published");
      await updatePage(pageId, projectId, objectUpdate, "draft");
    }

    // Cập nhật trạng thái của dự án
    await updateProject(projectId, { is_published: true });

    return { status: true };
  } catch (error) {
    throw new Error(
      "Đã xảy ra lỗi, không thể thực hiện yêu cầu của bạn ngay bây giờ. Vui lòng thử lại sau.",
    );
  }
}

interface FileItem {
  file: File;
  type: "thumbnail" | "avatar";
}

export async function saveThumbnailAction(
  fileList: FileItem[],
  referenceId: string | number,
) {
  //todo: check dung page cua minh.

  // Kiểm tra rằng mỗi loại chỉ có một tệp duy nhất
  const typeSet = new Set<string>();
  for (const item of fileList) {
    if (typeSet.has(item.type)) {
      throw new Error(`Chỉ có thể tải lên một tệp cho loại: ${item.type}`);
    }
    typeSet.add(item.type);
  }

  // Tạo một mảng các Promise để tải lên từng tệp
  const uploadPromises = fileList.map(({ file, type }) => {
    const uploadOptions = {
      ref: "api::page-layout.page-layout",
      refId: referenceId.toString(),
      field: type,
    };

    return uploadFileStrapi(file, uploadOptions);
  });

  try {
    await Promise.all(uploadPromises);
  } catch (error) {
    console.error("Có lỗi xảy ra trong quá trình tải lên:", error);
  }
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
  //todo: check dung page cua minh.

  if (_isEmpty(fileList)) {
    await savePageConfigAction(pageId, projectId, {
      config: settings,
    });
    return;
  }
  await saveThumbnailAction(fileList, indexId);
  await savePageConfigAction(pageId, projectId, {
    config: settings,
  });
}
