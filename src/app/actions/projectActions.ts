"use server";

import {
  createProject,
  getProject,
  getProjects,
  updateProject,
} from "@/services/projectService";
import { createPage } from "@/services/pageServices";

import {
  generateRandomString,
  isValidDomain,
  isValidSubdomain,
} from "@/utils/projectUltils";
import isEmpty from "lodash/isEmpty";
import _isEmpty from "lodash/isEmpty";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { getUser, getUserBasics, getUserParams } from "@/services/userServices";
import { updateProjectCover, uploadFileStrapi } from "@/services/uploadService";
import _truncate from "lodash/truncate";
import { ListProject, Project, ProjectConfig } from "@/types/project";
import { ImageData } from "@/types/strapi";
import _sum from "lodash/sum";
import { getTempMediaUrl, publishMediaOnWeb } from "@/app/actions/mediaActions";
import { updateFileAcl } from "@/services/s3Services";

function convertProjectClient(projects: Project[]) {
  if (_isEmpty(projects)) {
    return [];
  }

  return projects.map(async (project) => {
    const getCoverLink = await getTempMediaUrl(project.cover?.url);
    return {
      documentId: project.documentId,
      domain: project.domain,
      name: project.name,
      createdAt: project.createdAt,
      publishedAt: project.publishedAt,
      subdomain: project.subdomain,
      updatedAt: project.updatedAt,
      default_page: {
        documentId: project.default_page.documentId,
      },
      cover: getCoverLink || "",
      is_published: project.is_published,
    };
  });
}

export async function getProjectsByUser(): Promise<ListProject[]> {
  const user = await getUser();
  if (!user) return [];

  // Lấy danh sách publish project by user.
  const params = {
    populate: {
      projects: {
        populate: ["default_page", "cover"],
        filters: {
          publishedAt: {
            $notNull: true,
          },
          is_deleted: false,
        },
      },
    },
  };
  const userParamData = await getUserParams(user.id, params);
  if (!userParamData || !userParamData.projects) return [];

  const { projects } = userParamData;

  return Promise.all(convertProjectClient(projects));
}

export async function createProjectAction({
  name,
  subdomain,
  type,
}: {
  name: string;
  subdomain: string;
  type: string;
}) {
  if (!isValidSubdomain(subdomain)) {
    return {
      status: false,
      message: `${subdomain} không hợp lệ!`,
      data: {},
    };
  }

  const user = await getUser();

  const project = await createProject({
    name,
    subdomain,
    users_permissions_user: user?.id || null,
    type,
  });
  const { documentId: projectId } = project.data;

  const page = await createPage({
    project: projectId,
    config: DEFAULT_PAGE_CONFIG,
    data: { lg: [], sm: [], xs: [] },
  });
  const { documentId: pageId } = page.data;

  await updateProject(projectId, {
    page_layouts: { connect: pageId },
    default_page: { connect: pageId },
  });

  return {
    status: true,
    message: "Đã tạo project mới thành công!",
    data: {
      projectId,
      pageId,
    },
  };
}

export async function updateCoverAction(
  projectId: string,
  oldImageId: number | undefined,
  blob: Blob,
  //todo: check dung project cua minh.
) {
  const blobSizeInMB = blob.size / (1024 * 1024);

  // Kiểm tra nếu lớn hơn 5MB thì trả về false
  if (blobSizeInMB > 5) {
    return;
  }

  const imageData = (await updateProjectCover(blob, oldImageId)) as ImageData;
  await updateProject(projectId, { cover: imageData.id });
}

export async function deleteProjectAction(
  projectId: string,
  data: {
    is_deleted?: boolean;
  },
) {
  //todo: check dung project cua minh.
  await updateProject(projectId, data);

  return {
    status: true,
  };
}

export async function updateProjectAction(
  projectId: string,
  data: {
    name: string;
    subdomain: string;
    domain?: string;
    default_page?: string;
    config?: ProjectConfig;
  },
) {
  if (!isValidSubdomain(data.subdomain)) {
    return {
      status: false,
      message: `${data.subdomain} không hợp lệ!`,
      data: {},
    };
  }

  //todo: check dung project cua minh.

  // Đảm bảo subdomain lun lớn hơn 5 kí tự.
  const subdomain =
    data.subdomain.length < 5
      ? data.subdomain + generateRandomString(4)
      : data.subdomain;

  await updateProject(projectId, {
    ...data,
    name: _truncate(data.name, { length: 25 }), // Đảm bảo tên ko vượt quá 25 kí tự.
    subdomain,
    default_page: {
      connect: data.default_page,
    },
  });

  return {
    status: true,
  };
}

export async function saveProjectAction({
  projectId,
  payload,
  projectIndex,
  fileIcon = null,
}: {
  projectId: string;
  payload: {
    name: string;
    subdomain: string;
    domain?: string;
    default_page?: string;
    config?: ProjectConfig;
  };
  projectIndex: number;
  fileIcon: File | null;
}) {
  //todo: check dung project cua minh.
  if (!isValidSubdomain(payload.subdomain)) {
    return {
      status: false,
    };
  }

  if (payload.domain && !isValidDomain(payload.domain)) {
    return {
      status: false,
    };
  }

  if (fileIcon) {
    const ref = "api::project.project";
    await uploadFileStrapi(
      fileIcon,
      {
        ref,
        refId: projectIndex.toString(),
        field: "favicon",
      },
      true,
    );
  }

  await updateProjectAction(projectId, payload);
  return {
    status: true,
  };
}

export async function publishProjectAction(projectId: string, status: boolean) {
  //todo:  check dung project cua minh.

  try {
    await updateProject(projectId, {
      is_published: status,
    });

    const params = {
      populate: {
        page_layouts: {
          populate: {
            published_media: true,
          },
        },
      },
    };
    const projectResponse = await getProject(projectId, params);
    const { page_layouts = [] } = projectResponse.data as Project;
    await publishMediaOnWeb(page_layouts, status ? "public-read" : "private");
  } catch (error) {
    throw new Error(
      `Có lỗi xảy ra, không thể thực hiện yêu cầu của bạn ngay bây giờ. Vui lòng thử lại sao.`,
    );
  }
}

export async function checkSubdomainAction(subdomain: string) {
  if (!isValidSubdomain(subdomain)) {
    return { exists: false, subdomain };
  }

  const projects = await getProjects({
    filters: {
      subdomain: {
        $eq: subdomain,
      },
    },
  });

  const exists = !isEmpty(projects.data);
  return { exists, subdomain };
}

export async function checkDomainAction(domain: string) {
  const projects = await getProjects({
    filters: {
      domain: {
        $eq: domain,
      },
    },
  });

  const exists = !isEmpty(projects.data);
  return { exists, domain };
}

export async function getProjectStorage() {
  const user = await getUserBasics();
  if (!user) return 0;

  const { id } = user || {};

  const params = {
    populate: {
      projects: {
        filters: {
          is_deleted: false,
        },
        populate: {
          page_layouts: {
            filters: {
              is_deleted: false,
            },
          },
          cover: true,
          favicon: true,
        },
      },
    },
  };
  const getProjects = await getUserParams(id, params);
  if (!getProjects) return 0;

  if (_isEmpty(getProjects.projects)) return 0;

  const coverSize = (getProjects.projects || [])?.map(
    (p) => (p.cover?.size ?? 0) + (p.cover?.formats?.thumbnail.size ?? 0),
  );
  const faviconSize = (getProjects.projects || [])?.map(
    (p) => (p.favicon?.size ?? 0) + (p.favicon?.formats?.thumbnail.size ?? 0),
  );

  const mediaSize = _sum(coverSize) + _sum(faviconSize);

  const jsonString = JSON.stringify(getProjects);
  const sizeInBytes = Buffer.byteLength(jsonString, "utf8");
  const bytesToKB = sizeInBytes / 1024; // KB
  return bytesToKB + mediaSize;
}
