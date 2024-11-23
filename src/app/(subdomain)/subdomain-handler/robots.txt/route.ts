import "server-only";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  determineDomainInfo,
  fetchProject,
  getSubdomain,
} from "@/utils/subdomainUltils";

export async function GET(request: Request) {
  const headersList = await headers();
  const host = headersList.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const isDev = process.env.NODE_ENV === "development";
  const mainDomain = isDev ? "localhost" : process.env.MAIN_DOMAIN;

  // Nếu host là domain chính, trả về robots.txt mặc định
  if (hostWithoutPort === mainDomain) {
    const defaultRobots = `
User-agent: *
Disallow: /api/
Disallow: /_next/
Disallow: /static/
Allow: /
Sitemap: https://${mainDomain}/sitemap.xml
    `.trim();

    return new NextResponse(defaultRobots, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  }

  const subdomain = getSubdomain({ host: hostWithoutPort, isDev, mainDomain });

  // Xác định subdomain
  const { isSubdomain } = determineDomainInfo(subdomain);

  // Lấy path từ URL của request
  const url = new URL(request.url);
  const path = url.pathname; // Lấy đường dẫn sau tên miền

  // Lấy thông tin project dựa trên subdomain và path
  const { project } = await fetchProject(subdomain, isSubdomain, path);
  const {
    config: { is_show_search_engine },
  } = project;
  // Tạo nội dung robots.txt dựa trên project
  const robotsContent = `
User-agent: *
Disallow: /api/
Disallow: /_next/
Disallow: /static/
${is_show_search_engine ? "Allow" : "Disallow"}: /
${is_show_search_engine ? `Sitemap: https://${hostWithoutPort}/sitemap.xml` : ""}
    `.trim();

  return new NextResponse(robotsContent, {
    headers: {
      "Content-Type": "text/plain",
    },
  });
}
