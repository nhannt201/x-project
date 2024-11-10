"use server";

import {
  createProject,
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
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { getUser, getUserParams } from "@/services/userServices";
import {
  deleteFileStrapi,
  uploadBlobFileStrapi,
  uploadFileStrapi,
} from "@/services/uploadService";
import _truncate from "lodash/truncate";
import strapiApi from "@/lib/strapiApi";
import { ListProject, Project, ProjectConfig } from "@/types/project";
import _isEmpty from "lodash/isEmpty";
import { getKey, setKey } from "@/lib/redis";

async function getThumbnail(thumbnailName: string): Promise<string> {
  if (_isEmpty(thumbnailName)) return "";

  const key = `thumbnail:${thumbnailName}`;
  try {
    const cachedImage = await getKey(key);
    if (cachedImage) {
      const imageBase64 =
        cachedImage.startsWith('"') && cachedImage.endsWith('"')
          ? cachedImage.slice(1, -1)
          : cachedImage;
      return `data:image/png;base64,${imageBase64}`;
    }

    const response = await strapiApi.get(
      `${process.env.STRAPI_API_URL}/uploads/${thumbnailName}`,
      {
        responseType: "arraybuffer",
      },
    );

    if (response.status !== 200) {
      console.error(
        `Failed to fetch thumbnail: ${thumbnailName}, Status: ${response.status}`,
      );
      return "";
    }

    const imageBuffer = Buffer.from(response.data, "binary");
    const imageBase64 = imageBuffer.toString("base64");

    // Lưu trực tiếp chuỗi Base64 vào Redis, có thể đặt TTL là 1 giờ (3600 giây)
    await setKey(key, imageBase64);

    return `data:image/png;base64,${imageBase64}`;
  } catch (error) {
    console.error("Error getting thumbnail:", error);
    return "";
  }
}

function convertProjectClient(projects: Project[]) {
  if (_isEmpty(projects)) {
    return [];
  }

  return projects.map(async (project) => {
    const coverThumbnail = project.cover
      ? project.cover.formats.large.hash + project.cover.formats.large.ext
      : "";

    const cover = await getThumbnail(coverThumbnail);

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
      cover,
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
) {
  const blobSizeInMB = blob.size / (1024 * 1024);

  // Kiểm tra nếu lớn hơn 5MB thì trả về false
  if (blobSizeInMB > 5) {
    return {
      status: false,
    };
  }

  if (oldImageId) await deleteFileStrapi(oldImageId);
  const data = await uploadBlobFileStrapi(blob);
  const imageData = data[0];
  await updateProject(projectId, { cover: imageData.id });

  return {
    status: true,
  };
}
export async function deleteProjectAction(
  projectId: string,
  data: {
    is_deleted?: boolean;
  },
) {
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
    await uploadFileStrapi(fileIcon, ref, projectIndex.toString(), "favicon");
  }

  await updateProjectAction(projectId, payload);
  return {
    status: true,
  };
}

export async function publishProjectAction(projectId: string, status: boolean) {
  await updateProject(projectId, {
    is_published: status,
  });

  return {
    status: true,
  };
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
