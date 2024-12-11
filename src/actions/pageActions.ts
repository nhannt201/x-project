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
import {
  extractCompState,
  isValidCustomPath,
  isValidKeywordPath,
} from "@/utils/layoutUtils";
import { publishMediaOnPage } from "@/actions/mediaActions";

import { Project } from "@/types/project";
import { verifyMyProject } from "@/actions/projectActions";
import { getUserStorage } from "@/actions/usersActions";
import { decryptData } from "@/utils/rsaServerUtils";
import { encryptHook } from "@/utils/clientEncryption";
import { delKey, getKey, setKey } from "@/lib/redis";
import { getTemplateById } from "@/actions/templateActions";

export async function duplicatePageAction({
  projectId,
  title,
  pageId,
}: {
  projectId: string;
  title: string;
  pageId: string;
}) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
    );
  }

  const isMyPage = await verifyMyPage(projectId, pageId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền nhân bản trang này!. Tham chiếu page: ${pageId}`,
    );
  }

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

  return encryptHook(JSON.stringify(page.data), "duplicate_page");
}

export async function createPageAction({
  projectId,
  title,
  templateId = null,
}: {
  projectId: string;
  title: string;
  templateId: string | null;
}) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
    );
  }

  const totalPage = await getListPages(projectId);
  const storage = await getUserStorage();
  if (totalPage.length >= storage.plan.pages) {
    throw new Error(
      `Bạn đã vượt số trang có thể tạo trong gói hiện tại. Tham chiếu website: ${projectId}`,
    );
  }

  if (storage.isMaxStorage) {
    throw new Error(
      `Bạn đã đạt giới hạn lưu trữ. Tham chiếu website: ${projectId}`,
    );
  }

  const template = await getTemplateById(templateId);

  const page = await createPage({
    project: projectId,
    config: {
      ...(template
        ? { ...DEFAULT_PAGE_CONFIG, ...template.config }
        : DEFAULT_PAGE_CONFIG),
      title,
      path: toSlug(title) + "-" + generateRandomString(),
      keywords: "",
    },
    data: template
      ? template.data
      : {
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

  return encryptHook(JSON.stringify(page.data), "new_page_created");
}

async function savePageConfigAction(
  pageId: string,
  projectId: string,
  data: { config: PageSettings },
) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
    );
  }

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error(
      `Bạn đã đạt giới hạn lưu trữ. Tham chiếu website: ${projectId}`,
    );
  }

  const isMyPage = await verifyMyPage(projectId, pageId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu page: ${pageId}`,
    );
  }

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
      page_layouts: true,
    },
  });
  if (!projectResponse) {
    throw new Error(`Không tìm thấy dữ liệu cho web với ID: ${projectDocId}`);
  }
  const { page_layouts = [] } = projectResponse.data as Project;
  return page_layouts;
}

export async function verifyMyPage(projectDocId: string, pageDocId: string) {
  const listPages = await getListPages(projectDocId);
  const myPage = listPages.find((p) => p.documentId === pageDocId);
  return Boolean(myPage);
}

export async function deletePageAction({
  projectId,
  pageId,
}: {
  pageId: string;
  projectId: string;
}) {
  const isMyPage = await verifyMyPage(projectId, pageId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!.  Tham chiếu page: ${pageId}`,
    );
  }

  const pageLists = await getListPages(projectId);
  const listPageId = pageLists.map((p: Page) => p.documentId);

  await updatePage(pageId, projectId, {
    is_deleted: true,
    is_published: false,
  });

  await updateProject(projectId, {
    page_layouts: listPageId.filter((p: string) => p !== pageId),
  });

  return { status: true };
}

export async function saveComponentsAction(
  pageId: string,
  projectId: string,
  dataEncode: string,
) {
  const cachedKey = `page:${pageId}:components:data`;
  const cachedData = await getKey(cachedKey);
  if (cachedData && dataEncode === JSON.parse(cachedData)) {
    return;
  }

  if (cachedData) {
    await delKey(cachedKey);
  } else {
    await setKey(cachedKey, dataEncode, 120);
  }

  const isMyPage = await verifyMyPage(projectId, pageId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu page: ${pageId}`,
    );
  }

  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
    );
  }

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error(
      `Bạn đã đạt giới hạn lưu trữ. Tham chiếu website: ${projectId}`,
    );
  }

  const data = decryptData(dataEncode) as { data: LayoutResponsive };

  const validateTotalLGComp =
    Object.keys(extractCompState(data.data.lg)).length >
    storage.plan.componentLimit;
  const validateTotalSMComp =
    Object.keys(extractCompState(data.data.sm)).length >
    storage.plan.componentLimit;
  const validateTotalXSComp =
    Object.keys(extractCompState(data.data.xs)).length >
    storage.plan.componentLimit;
  if (validateTotalLGComp || validateTotalSMComp || validateTotalXSComp) {
    throw new Error(
      `Bạn đã vượt quá số lượng thành phần có thể lưu. Tham chiếu trang: ${pageId}`,
    );
  }

  await updatePage(pageId, projectId, data);
}

export async function publishPageAction(
  pageId: string,
  projectId: string,
  status: boolean,
) {
  try {
    const isMyPage = await verifyMyPage(projectId, pageId);
    if (!isMyPage) {
      throw new Error(
        `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
      );
    }

    const params = {
      populate: { thumbnail: true, avatar: true },
    };

    // Lấy dữ liệu của trang
    const pageData = await getPage(pageId, params);
    if (!pageData) {
      throw new Error(`Không tìm thấy dữ liệu cho trang với ID: ${pageId}`);
    }

    if (status) {
      // Xuất bản media liên quan đến trang
      await publishMediaOnPage(pageData.data);

      // Cập nhật trạng thái của trang
      await updatePage(
        pageId,
        projectId,
        {
          is_published: true,
          is_draft: false,
        },
        "published",
      );
    } else {
      const objectUpdate = {
        is_published: false,
        is_draft: true,
      };

      // Cập nhật trạng thái của trang
      await updatePage(pageId, projectId, objectUpdate, "published");
      await updatePage(pageId, projectId, objectUpdate, "draft");
    }

    // Cập nhật trạng thái của dự án
    await updateProject(projectId, { is_published: true });

    return { status: true };
  } catch (error) {
    console.error(error);
    throw new Error(
      "Đã xảy ra lỗi, không thể thực hiện yêu cầu của bạn ngay bây giờ. Vui lòng thử lại sau.",
    );
  }
}

interface FileItem {
  file: File;
  type: "thumbnail" | "avatar";
}

async function saveThumbnailAction(
  fileList: FileItem[],
  referenceId: string | number,
) {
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
  data,
  projectId,
  pageId,
}: {
  fileList: { file: File; type: "thumbnail" | "avatar" }[];
  indexId: number;
  data: string;
  projectId: string;
  pageId: string;
}) {
  const isMyPage = await verifyMyPage(projectId, pageId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu page: ${pageId}`,
    );
  }

  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectId}`,
    );
  }

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error(`Bạn đã đạt giới hạn lưu trữ. Tham chiếu page: ${pageId}`);
  }

  const settings = decryptData(data) as PageSettings;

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

export async function getPageListByProjectId(projectId: string) {
  const project = await getProject(projectId, {
    populate: {
      page_layouts: {
        populate: ["avatar", "thumbnail"],
      },
    },
  });

  const { page_layouts } = project.data;
  return encryptHook(JSON.stringify(page_layouts), "pageList_action");
}
