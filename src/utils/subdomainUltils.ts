import { notFound, redirect } from "next/navigation";
import { getProjects } from "@/services/projectService";
import _head from "lodash/head";
import _isEmpty from "lodash/isEmpty";
import { Project } from "@/types/project";

// Hàm chia sẻ để lấy project
export const fetchProject = async (
  domain: string,
  isSubdomain: boolean,
  path?: string | undefined,
): Promise<Project> => {
  const params = {
    populate: {
      default_page: {
        populate: ["avatar", "thumbnail"],
      },
      favicon: true,
      page_layouts: {
        populate: ["avatar", "thumbnail"],
      },
    },
    fields: ["name", "subdomain", "domain", "config", "is_published"],
    filters: {
      is_deleted: {
        $ne: true,
      },
      ...(isSubdomain
        ? { subdomain: { $eq: domain } }
        : { domain: { $eq: domain } }),
    },
  };
  const res = await getProjects(params);

  // Không tìm thấy project.
  if (_isEmpty(res.data)) {
    redirect(process.env.UYU_URL ?? "https://uyu.vn");
  }

  // Chỉ cho truy cập thông qua custom domain.
  const project = _head(res.data) as Project;
  if (!project.is_published) redirect(process.env.UYU_URL ?? "https://uyu.vn");

  if (project.config.restrict_to_custom_domain && isSubdomain) {
    redirect(`http://${project.domain}${path ?? "/"}`);
  }

  if (project.default_page === null) return notFound();

  return project;
};

// Hàm để xác định displayName và isSubdomain
export const determineDomainInfo = (
  hostWithoutPort: string,
  isDev: boolean,
  mainDomain: string,
): { displayName: string; isSubdomain: boolean } => {
  let displayName = "";
  let isSubdomain = true;

  if (isDev) {
    // Trường hợp 'demo.localhost'
    const parts = hostWithoutPort.split(".");
    if (parts.length >= 2 && parts[parts.length - 1] === "localhost") {
      displayName = parts.slice(0, -1).join(".");
      isSubdomain = true;
    } else {
      // Custom domain trong môi trường dev
      displayName = hostWithoutPort;
      isSubdomain = false;
    }
  } else {
    // Môi trường production
    const mainDomainParts = mainDomain.split(".");
    const hostParts = hostWithoutPort.split(".");
    if (
      hostParts.length > mainDomainParts.length &&
      hostParts.slice(-mainDomainParts.length).join(".") === mainDomain
    ) {
      // Subdomain của mainDomain
      displayName = hostParts.slice(0, -mainDomainParts.length).join(".");
      isSubdomain = true;
    } else {
      // Custom domain
      displayName = hostParts[0];
      isSubdomain = false;
    }
  }

  return { displayName, isSubdomain };
};
