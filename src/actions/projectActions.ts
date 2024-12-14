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
import {
  getTempMediaUrl,
  getTempMediaUrlFromKey,
} from "@/actions/mediaActions";
import { getUserStorage } from "@/actions/usersActions";
import { PlanFeatures } from "@/types/user";
import { delAll, getKey, setKey } from "@/lib/redis";
import { decryptData } from "@/utils/rsaServerUtils";
import { getPublicKey } from "@/actions/rsaActions";
import { encryptData } from "@/utils/rsaClientUtils";
import { getTemplateById } from "@/actions/templateActions";

function convertProjectClient(projects: Project[]) {
  if (_isEmpty(projects)) {
    return [];
  }

  return projects.map(async (project) => {
    const getCoverLink = await getTempMediaUrl(project.cover?.url, 1800);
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
      coverId: project.cover?.id,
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

async function getCurrentProject(docId: string) {
  const projects = await getProjectsByUser();
  return projects.find((p) => p.documentId === docId && p.documentId !== null);
}

export async function verifyMyProject(docId: string) {
  const myProject = await getCurrentProject(docId);
  return Boolean(myProject);
}

async function getMyTotalProject() {
  const projects = await getProjectsByUser();
  return projects.length;
}

export async function createProjectAction(dataEncoded: string) {
  const data = decryptData(dataEncoded) as {
    name: string;
    subdomain: string;
    type: string;
    templateId: string | null;
  };
  const { name, subdomain, type, templateId = null } = data;
  const storage = await getUserStorage();
  const totalProjects = await getMyTotalProject();

  if (totalProjects >= storage.plan.maxWebsites) {
    throw new Error("Bạn đã đạt đến giới hạn website!");
  }

  if (storage.isMaxStorage) {
    throw new Error("Bạn đã đạt đến giới hạn lưu trữ!");
  }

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

  const template = await getTemplateById(templateId);

  const page = await createPage({
    project: projectId,
    config: template
      ? { ...DEFAULT_PAGE_CONFIG, ...template.config }
      : DEFAULT_PAGE_CONFIG,
    data: template ? template.data : { lg: [], sm: [], xs: [] },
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

export async function updateCoverAction(projectId: string, blob: Blob) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error("Bạn đã đạt đến giới hạn lưu trữ!");
  }

  const blobSizeInMB = blob.size / (1024 * 1024);

  // Kiểm tra nếu lớn hơn 5MB thì trả về false
  if (blobSizeInMB > 10) {
    console.error("Ảnh thu nhỏ quá lớn để lưu trữ!");
    return;
  }

  const currentProject = await getCurrentProject(projectId);
  const imageData = (await updateProjectCover(
    blob,
    currentProject?.coverId,
  )) as ImageData;
  if (imageData?.id) {
    await updateProject(projectId, { cover: imageData.id });
  }
}

export async function deleteProjectAction(projectId: string) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }
  await updateProject(projectId, { is_deleted: true });

  return {
    status: true,
  };
}

export async function updateProjectAction(
  projectId: string,
  dataEncoded: string,
) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error("Bạn đã đạt đến giới hạn lưu trữ!");
  }

  const data = decryptData(dataEncoded) as {
    name: string;
    subdomain: string;
    domain?: string;
    default_page?: string;
    config?: ProjectConfig;
    gtmId?: string;
  };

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
  dataEncoded,
  projectIndex,
  fileIcon = null,
}: {
  projectId: string;
  dataEncoded: string;
  projectIndex: number;
  fileIcon: File | null;
}) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  const payload = decryptData(dataEncoded) as {
    name: string;
    subdomain: string;
    domain?: string;
    default_page?: string;
    config?: ProjectConfig;
  };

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

  let iconUrl = null;

  if (fileIcon) {
    const ref = "api::project.project";
    const iconUploaded = await uploadFileStrapi(
      fileIcon,
      {
        ref,
        refId: projectIndex.toString(),
        field: "favicon",
      },
      true,
    );
    if (iconUploaded) {
      iconUrl = await getTempMediaUrlFromKey(
        iconUploaded?.hash + iconUploaded?.ext,
      );
    }
  }
  const publicKey = btoa(await getPublicKey());
  const data = encryptData(publicKey, payload);
  await updateProjectAction(projectId, data);

  return {
    status: true,
    iconUrl,
  };
}

export async function publishProjectAction(projectId: string, status: boolean) {
  const isMyProject = await verifyMyProject(projectId);
  if (!isMyProject) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  try {
    await updateProject(projectId, {
      is_published: status,
    });
  } catch {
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

export async function getProjectStorage(): Promise<number> {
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

export async function getProjectPlan(
  projectDocId: string,
): Promise<PlanFeatures> {
  const key = `projects:${projectDocId}:plan}`;
  const cachedData = await getKey(key);
  if (cachedData) {
    return JSON.parse(cachedData);
  }

  const params = {
    fields: ["type", "domain", "subdomain"],
    populate: {
      users_permissions_user: {
        fields: ["expiration_date"],
        populate: {
          plan_upgrade: {
            fields: ["features"],
          },
        },
      },
    },
  };

  const project = await getProject(projectDocId, params);

  const features = project.data?.users_permissions_user?.plan_upgrade?.features;
  await setKey(key, features);

  return features;
}

export async function deleteUserProjectCache() {
  const projects = await getProjectsByUser();
  const listProjectIds = projects.map((project) => project.documentId);

  const deletePromises = listProjectIds.map((key) =>
    delAll(`projects:${key}*`),
  );

  await Promise.all(deletePromises);
}
