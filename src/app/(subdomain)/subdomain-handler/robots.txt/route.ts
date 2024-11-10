import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { determineDomainInfo, fetchProject } from "@/utils/subdomainUltils";

export async function GET(request: Request) {
  const headersList = await headers();
  const host = headersList.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const isDev = process.env.NODE_ENV === "development";
  const mainDomain = isDev ? "localhost" : "uyu.vn";

  // Nếu host là domain chính, trả về robots.txt mặc định
  if (hostWithoutPort === mainDomain) {
    const defaultRobots = `
User-agent: *
Allow: /
Sitemap: https://${mainDomain}/sitemap.xml
    `.trim();

    return new NextResponse(defaultRobots, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  }

  // Xác định subdomain
  const { displayName, isSubdomain } = determineDomainInfo(
    hostWithoutPort,
    isDev,
    mainDomain,
  );

  // Lấy path từ URL của request
  const url = new URL(request.url);
  const path = url.pathname; // Lấy đường dẫn sau tên miền

  // Lấy thông tin project dựa trên subdomain và path
  const project = await fetchProject(displayName, isSubdomain, path);
  const {
    config: { is_show_search_engine },
  } = project;
  // Tạo nội dung robots.txt dựa trên project
  const robotsContent = `
User-agent: *
${is_show_search_engine ? "Allow" : "Disallow"}: /
${is_show_search_engine ? `Sitemap: https://${hostWithoutPort}/sitemap.xml` : ""}
    `.trim();

  return new NextResponse(robotsContent, {
    headers: {
      "Content-Type": "text/plain",
    },
  });
}
