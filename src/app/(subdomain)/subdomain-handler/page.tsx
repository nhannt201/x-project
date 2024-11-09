import { notFound, redirect } from "next/navigation";
import { Metadata } from "next";
import { headers } from "next/headers";
import { getProjects } from "@/services/projectService";

import _head from "lodash/head";
import _trimStart from "lodash/trimStart";
import _isEmpty from "lodash/isEmpty";

import LayoutPublish from "../../../ui/Editor/Layout/LayoutPublish";
import { Project } from "@/types/project";
import { convertPageOptions } from "@/utils/projectUltils";

interface SubdomainHandlerProps {
  searchParams: { path?: string };
}

// Hàm chia sẻ để lấy project
const fetchProject = async (
  domain: string,
  isSubdomain: boolean,
): Promise<Project> => {
  const params = {
    populate: ["default_page", "page_layouts"],
    fields: ["name", "subdomain", "domain", "restrict_to_custom_domain"],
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
  if (project.restrict_to_custom_domain && isSubdomain) {
    return notFound();
  }

  return project;
};

// Hàm để xác định displayName và isSubdomain
const determineDomainInfo = (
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

// Hàm generateMetadata
export async function generateMetadata({
  searchParams,
}: SubdomainHandlerProps): Promise<Metadata> {
  const { path } = await searchParams;

  const headersList = await headers();
  const host = headersList.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const isDev = process.env.NODE_ENV === "development";
  const mainDomain = isDev ? "localhost" : "uyu.vn";

  // Nếu host là domain chính, không xử lý ở đây
  if (hostWithoutPort === mainDomain) {
    return {};
  }

  const { displayName, isSubdomain } = determineDomainInfo(
    hostWithoutPort,
    isDev,
    mainDomain,
  );

  const project = await fetchProject(displayName, isSubdomain);
  const {
    page_layouts,
    default_page,
    name: siteName,
    is_show_search_engine,
  } = project;

  const getPage = () => {
    if (path === "/") return default_page;
    const pageByPath = page_layouts.find(
      (p) => p.config.path === _trimStart(path, "/"),
    );
    if (_isEmpty(pageByPath)) return notFound();
    return pageByPath;
  };
  const { config, is_published } = getPage();

  if (!is_published) {
    return notFound();
  }

  return {
    title: config.title,
    description: config.description,
    keywords: config.keywords,
    robots: {
      index: is_show_search_engine,
      follow: is_show_search_engine,
    },
    openGraph: {
      title: config.title,
      description: config.description,
      url: `https://${hostWithoutPort}${path === "/" ? "" : (path ?? "")}`,
      siteName: siteName,
      // images: [
      //     {
      //         url: 'https://example.com/image.jpg',
      //         width: 800,
      //         height: 600,
      //         alt: 'Mô tả hình ảnh',
      //     },
      // ],
      // Thêm các thuộc tính Open Graph khác nếu cần
    },
    // Thêm các trường metadata khác tại đây nếu cần
  };
}

const SubdomainHandler = async ({ searchParams }: SubdomainHandlerProps) => {
  const { path } = await searchParams;

  const headersList = await headers();
  const host = headersList.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const isDev = process.env.NODE_ENV === "development";
  const mainDomain = isDev ? "localhost" : "uyu.vn";

  // Nếu host là domain chính, không xử lý ở đây
  if (hostWithoutPort === mainDomain) {
    notFound();
  }

  const { displayName, isSubdomain } = determineDomainInfo(
    hostWithoutPort,
    isDev,
    mainDomain,
  );

  const { page_layouts, default_page } = await fetchProject(
    displayName,
    isSubdomain,
  );

  const getPage = () => {
    if (path === "/") return default_page;
    const pageByPath = page_layouts.find(
      (p) => p.config.path === _trimStart(path, "/"),
    );
    if (_isEmpty(pageByPath)) return notFound();
    return pageByPath;
  };
  const pageData = getPage();

  const pageOptions = convertPageOptions(page_layouts);

  return (
    <LayoutPublish
      components={pageData.data}
      pageData={pageData}
      pageOptions={pageOptions}
    />
  );
};

export default SubdomainHandler;
