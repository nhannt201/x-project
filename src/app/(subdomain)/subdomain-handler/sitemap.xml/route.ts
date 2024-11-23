import "server-only";
import { NextResponse } from "next/server";
import {
  determineDomainInfo,
  fetchProject,
  getSubdomain,
} from "@/utils/subdomainUltils";
import { escapeXml } from "@/utils/xmlUtils";
import { headers } from "next/headers";

export async function GET(request: Request) {
  const headersList = await headers();
  const host = headersList.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const isDev = process.env.NODE_ENV === "development";
  const mainDomain = isDev ? "localhost" : process.env.MAIN_DOMAIN;
  if (hostWithoutPort === mainDomain) {
    const listPath = ["/sign-in", "/sign-up", "/terms", "/privacy"];
    const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeXml(`https://${mainDomain}`)}</loc>
    <priority>1.0</priority>
  </url>
  ${listPath
    .map(
      (url) => `
  <url>
    <loc>${escapeXml(`https://${mainDomain}${url}`)}</loc>
    <priority>0.5</priority>
  </url>
  `,
    )
    .join("")}</urlset>`;

    return new NextResponse(emptySitemap, {
      headers: {
        "Content-Type": "application/xml",
      },
    });
  }

  const subdomain = getSubdomain({ host: hostWithoutPort, isDev, mainDomain });

  // Xác định subdomain
  const { isSubdomain } = determineDomainInfo(subdomain);

  const url = new URL(request.url);
  const path = url.pathname; // Lấy đường dẫn sau tên miền

  // Lấy thông tin project dựa trên subdomain và path
  const { project } = await fetchProject(subdomain, isSubdomain, path);
  const { page_layouts, default_page } = project;
  // Lấy tất cả các đường dẫn từ project và thêm dấu "/" ở đầu
  const paths = page_layouts
    .filter((p) => p.is_published && !Boolean(p.config.hideSEO))
    .map((page) => {
      const pagePath = page.config.path.startsWith("/")
        ? page.config.path
        : `/${page.config.path}`;
      return {
        loc: `https://${hostWithoutPort}${pagePath}`,
        lastmod: page.publishedAt
          ? new Date(page.publishedAt).toISOString()
          : undefined,
        priority: "0",
      };
    })
    .filter(Boolean);

  // Thêm trang chủ nếu có default_page
  if (default_page && default_page.config.hideSEO === false) {
    paths.push({
      loc: `https://${hostWithoutPort}/`,
      lastmod: default_page.publishedAt
        ? new Date(default_page.publishedAt).toISOString()
        : undefined,
      priority: isSubdomain ? "0.8" : "1.0",
    });
  }

  // Tạo nội dung sitemap.xml với escaping các entity
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${paths
    .map(
      (url) => `
  <url>
    <loc>${escapeXml(url.loc)}</loc>
    ${url.lastmod ? `<lastmod>${escapeXml(url.lastmod)}</lastmod>` : ""}
   ${url.priority !== "0" ? `<priority>${url.priority}</priority>` : ""}
  </url>
  `,
    )
    .join("")}
</urlset>`;

  return new NextResponse(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
