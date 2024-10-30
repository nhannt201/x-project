"use server";

import {
  createProject,
  getProjects,
  updateProject,
} from "@/services/projectService";
import { createPage } from "@/services/pageServices";

import { isValidSubdomain } from "@/utils/projectUltils";
import isEmpty from "lodash/isEmpty";
import { DEFAULT_CONFIG } from "@/utils/constant";
import { getUser, getUserParams } from "@/services/userServices";
import { uploadFileStrapi } from "@/services/uploadService";

export async function getProjectsByUser() {
  const user = await getUser();
  if (!user) return [];

  // Lay danh sach publish project by user.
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
  if (!userParamData) return [];

  return userParamData.projects;
}

export async function createProjectAction({
  name,
  subdomain,
}: {
  name: string;
  subdomain: string;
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
  });
  const { documentId: projectId } = project.data;

  const page = await createPage({
    title: "Homepage",
    path: "homepage",
    project: projectId,
    config: DEFAULT_CONFIG,
    data: { lg: [], sm: [], xs: [] },
    description: "",
  });
  const { documentId: pageId } = page.data;

  await updateProject(projectId, {
    page_layouts: [pageId],
    default_page: pageId,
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
  const data = await uploadFileStrapi(blob);
  const imageData = data[0];
  await updateProject(projectId, { cover: imageData.id });
  return {
    status: true,
    message: "Đã lưu ảnh thu nhỏ!",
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
    message: "Đã cập nhật project thành công!",
  };
}

export async function updateProjectAction(
  projectId: string,
  data: {
    name: string;
    subdomain: string;
    domain?: string;
    default_page?: string;
  },
) {
  if (!isValidSubdomain(data.subdomain)) {
    return {
      status: false,
      message: `${data.subdomain} không hợp lệ!`,
      data: {},
    };
  }

  await updateProject(projectId, data);

  return {
    status: true,
    message: "Đã cập nhật project thành công!",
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
