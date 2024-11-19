import { notFound } from "next/navigation";
import { Metadata } from "next";

import _trimStart from "lodash/trimStart";
import _isEmpty from "lodash/isEmpty";

import LayoutPublish from "@/ui/Editor/Layout/LayoutPublish/LayoutPublish";
import { convertPageOptions } from "@/utils/projectUltils";
import { determineDomainInfo, fetchProject } from "@/utils/subdomainUltils";
import { OpenGraphType } from "next/dist/lib/metadata/types/opengraph-types";

interface SubdomainHandlerProps {
  searchParams: Promise<{ path?: string; subdomain?: string }>;
}

// Hàm generateMetadata
export async function generateMetadata({
  searchParams,
}: SubdomainHandlerProps): Promise<Metadata> {
  const { path, subdomain } = await searchParams;

  if (!subdomain) {
    return notFound();
  }

  const { isSubdomain } = determineDomainInfo(subdomain);

  if (_isEmpty(subdomain)) {
    return notFound();
  }

  const project = await fetchProject(subdomain, isSubdomain, path);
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

  const {
    config,
    is_published,
    publishedAt,
    thumbnail,
    avatar,
    published_media,
  } = getPage();
  if (!is_published) {
    return notFound();
  }

  const publishedMedia = _isEmpty(published_media)
    ? []
    : (published_media ?? []);

  const baseCDNPath =
    process.env.CDN_URL + "/" + process.env.S3_BUCKET_NAME + "/";
  const images = [];
  if (thumbnail?.url && publishedMedia.find((p) => p.id === thumbnail.id)) {
    images.push({
      url: baseCDNPath + thumbnail.hash + thumbnail.ext,
      width: 1200,
      height: 630,
    });
  }

  if (avatar?.url && publishedMedia.find((p) => p.id === avatar.id)) {
    images.push({
      url: baseCDNPath + avatar.hash + avatar.ext,
      width: 1200,
      height: 1200,
    });
  }

  const url = `https://${subdomain}${path === "/" ? "" : (path ?? "")}`;

  const icon = [];
  if (favicon?.hash) {
    icon.push({
      url: baseCDNPath + favicon.hash + favicon.ext,
      sizes: "32x32",
      type: "image/x-icon",
    });
  }

  const title = is_show_site_name_in_title
    ? `${config.title} | ${siteName}`
    : config.title;

  return {
    metadataBase: new URL(`https://${subdomain}`),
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
    },
    icons: {
      icon,
    },
  };
}

const SubdomainHandler = async ({ searchParams }: SubdomainHandlerProps) => {
  const { path, subdomain } = await searchParams;

  if (!subdomain) {
    notFound();
  }

  const { isSubdomain } = determineDomainInfo(subdomain);

  if (_isEmpty(subdomain)) {
    notFound();
  }

  const { page_layouts, default_page } = await fetchProject(
    subdomain,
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

  if (!pageData) {
    notFound();
  }

  const pageOptions = convertPageOptions(page_layouts);
  const baseCDNUrl = process.env.CDN_URL! + "/" + process.env.S3_BUCKET_NAME!;
  return (
    <LayoutPublish
      components={pageData.data}
      pageData={pageData}
      pageOptions={pageOptions}
      baseCDNUrl={baseCDNUrl}
    />
  );
};

export default SubdomainHandler;
