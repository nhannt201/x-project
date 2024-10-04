"use server";

import {
  createProject,
  getProjects,
  updateProject,
} from "@/services/projectService";
import { createPage } from "@/services/pageServices";

import { isValidSubdomain } from "@/utils/projectUltils";
import isEmpty from "lodash/isEmpty";

const DEFAULT_PAGE_NAME = "Homepage";
const DEFAULT_SLUG_HOME = "/";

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

  const project = await createProject({ name, subdomain });
  const { documentId: projectId } = project.data;

  const page = await createPage({
    title: DEFAULT_PAGE_NAME,
    path: DEFAULT_SLUG_HOME,
    project: projectId,
    pageConfig: {},
    layoutConfig: {},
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
