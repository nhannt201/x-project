import { notFound } from "next/navigation";
import { Metadata } from "next";
import { headers } from "next/headers";

import _trimStart from "lodash/trimStart";
import _isEmpty from "lodash/isEmpty";

import LayoutPublish from "../../../ui/Editor/Layout/LayoutPublish";
import { convertPageOptions } from "@/utils/projectUltils";
import { determineDomainInfo, fetchProject } from "@/utils/subdomainUltils";
import { OpenGraphType } from "next/dist/lib/metadata/types/opengraph-types";

interface SubdomainHandlerProps {
  searchParams: { path?: string };
}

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

  const project = await fetchProject(displayName, isSubdomain, path);
  const {
    page_layouts,
    default_page,
    name: siteName,
    config: { is_show_search_engine, is_show_site_name_in_title },
    favicon,
    type = "website",
  } = project;

  const getPage = () => {
    if (path === "/") return default_page;
    const pageByPath = page_layouts.find(
      (p) => p.config.path === _trimStart(path, "/"),
    );
    if (_isEmpty(pageByPath)) return notFound();
    return pageByPath;
  };
  const { config, is_published, publishedAt } = getPage();

  if (!is_published) {
    return notFound();
  }

  const images = [];

  if (config.thumbnailUrl) {
    images.push({
      url: process.env.CDN_URL + config.thumbnailUrl,
      width: 1200,
      height: 630,
    });
  }

  if (config.avatarUrl) {
    images.push({
      url: process.env.CDN_URL + config.avatarUrl,
      width: 1200,
      height: 1200,
    });
  }

  const url = `https://${hostWithoutPort}${path === "/" ? "" : (path ?? "")}`;

  const icon = [];
  if (favicon?.url) {
    icon.push({
      url: process.env.CDN_URL + favicon.url,
      sizes: "32x32",
      type: "image/x-icon",
    });
  }

  const title = is_show_site_name_in_title
    ? `${config.title} | ${siteName}`
    : config.title;
  return {
    metadataBase: new URL(`https://${hostWithoutPort}`),
    title,
    description: config.description,
    keywords: config.keywords,
    robots: {
      index: is_show_search_engine,
      follow: is_show_search_engine,
    },
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description: config.description,
      url,
      siteName,
      images,
      locale: "vi_VN",
      type: type as OpenGraphType,
      ...(publishedAt && { publishedTime: publishedAt }),
      // authors: ['Seb', 'Josh'],
      // Thêm các thuộc tính Open Graph khác nếu cần
    },
    icons: {
      icon,
    },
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
    path,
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
