import "server-only";
import { notFound, redirect } from "next/navigation";
import { getProjects } from "@/services/projectService";
import _head from "lodash/head";
import _isEmpty from "lodash/isEmpty";
import { Project } from "@/types/project";
import { getProjectPlan } from "@/app/actions/projectActions";

// Hàm chia sẻ để lấy project
export const fetchProject = async (
  domain: string,
  isSubdomain: boolean,
  path?: string | undefined,
): Promise<{ project: Project; isNoAds: boolean }> => {
  const params = {
    populate: {
      default_page: {
        populate: {
          avatar: {
            fields: ["hash", "ext"],
          },
          thumbnail: {
            fields: ["hash", "ext"],
          },
        },
      },
      favicon: true,
      page_layouts: {
        fields: [
          "publishedAt",
          "config",
          "data",
          "publishedAt",
          "is_published",
        ],
        populate: {
          avatar: {
            fields: ["hash", "ext"],
          },
          thumbnail: {
            fields: ["hash", "ext"],
          },
        },
      },
    },
    fields: ["name", "subdomain", "domain", "config", "is_published", "gtmId"],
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

  const plan = await getProjectPlan(project.documentId);

  const isNoAds = plan.noAds;

  return { project, isNoAds };
};

export const determineDomainInfo = (
  domain: string,
): { isSubdomain: boolean } => {
  return { isSubdomain: !domain.includes(".") };
};

export const getSubdomain = ({
  host,
  isDev,
  mainDomain,
}: {
  host: string;
  isDev: boolean;
  mainDomain?: string;
}) => {
  const regex = isDev
    ? new RegExp(`^(?<subdomain>.+)\\.localhost$`)
    : new RegExp(`^(?<subdomain>.+)\\.${mainDomain}$`);

  let subdomain = "";

  if (regex.test(host)) {
    const match = host.match(regex);
    subdomain = match?.groups?.subdomain || "";
  } else {
    // Nếu host không phải subdomain của mainDomain, nhưng được phép
    subdomain = host.toLowerCase();
  }

  return subdomain;
};
