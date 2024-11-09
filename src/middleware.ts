/* eslint-disable @typescript-eslint/no-explicit-any */
// src/middleware.ts

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Lấy JWT_SECRET từ biến môi trường
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

const encoder = new TextEncoder();
const secret = encoder.encode(JWT_SECRET);

// Xác định môi trường
const isDev = process.env.NODE_ENV === "development";

// Định nghĩa mainDomain dựa trên môi trường
const mainDomain = isDev ? "localhost" : "uyu.vn";

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";

  // Loại bỏ cổng nếu có, ví dụ: 'localhost:3000' -> 'localhost'
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  // Lấy đường dẫn của yêu cầu
  const { pathname } = request.nextUrl;

  // Kiểm tra nếu yêu cầu là /robots.txt hoặc /sitemap.xml
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    const url = request.nextUrl.clone();
    url.pathname = `/subdomain-handler${pathname}`;
    return NextResponse.rewrite(url);
  }

  // Kiểm tra xem yêu cầu có đến từ subdomain 'cdn' không
  const isCdnSubdomain = (() => {
    if (isDev) {
      return hostWithoutPort === "cdn.localhost";
    }
    return hostWithoutPort === `cdn.${mainDomain}`;
  })();

  if (isCdnSubdomain) {
    const url = request.nextUrl.clone();
    url.pathname = `/cdn-handler${pathname}`;
    return NextResponse.rewrite(url);
  }

  // Kiểm tra nếu host là domain chính
  const isMainDomain = hostWithoutPort === mainDomain;

  // Nếu không phải domain chính, xử lý subdomain khác
  if (!isMainDomain) {
    try {
      // Xử lý subdomain
      const regex = isDev
        ? new RegExp(`^(?<subdomain>.+)\\.localhost$`)
        : new RegExp(`^(?<subdomain>.+)\\.${mainDomain}$`);

      let subdomain = "";

      if (regex.test(hostWithoutPort)) {
        const match = hostWithoutPort.match(regex);
        subdomain = match?.groups?.subdomain || "";
      } else {
        // Nếu host không phải subdomain của mainDomain, nhưng được phép
        subdomain = hostWithoutPort;
      }

      if (subdomain) {
        const originalPath = request.nextUrl.pathname;

        const url = request.nextUrl.clone();
        url.pathname = `/subdomain-handler`;
        url.searchParams.set("subdomain", subdomain);
        url.searchParams.set("path", originalPath);
        return NextResponse.rewrite(url);
      }
    } catch (error: any) {
      console.error("Error checking allowed subdomains:", error.message);
      // Xử lý lỗi khi gọi API (có thể chuyển hướng tới trang lỗi tùy chỉnh)
      return NextResponse.rewrite(new URL("/error", request.url));
    }
  } else {
    // Nếu là domain chính, xử lý các logic sau:

    // Chuyển hướng các trang đã login.
    const authRoutes = [
      "/sign-in",
      "/sign-up",
      "/confirm-email",
      "/reset-password",
      "/forgot-password",
    ];
    if (authRoutes.includes(pathname)) {
      const token = request.cookies.get("token")?.value;

      if (token) {
        try {
          // Xác thực JWT bằng 'jose'
          await jwtVerify(token, secret, {
            algorithms: ["HS256"], // Đảm bảo thuật toán này phù hợp với cấu hình JWT của Strapi
          });
          // Nếu token hợp lệ, chuyển hướng đến /projects
          return NextResponse.redirect(new URL("/projects", request.url));
        } catch (error: any) {
          console.error("Authentication error for auth routes:", error.message);
          // Nếu token không hợp lệ, cho phép truy cập vào /sign-in hoặc /sign-up
          // Không cần chuyển hướng, tiếp tục xử lý yêu cầu
        }
      }
      // Nếu không có token, cho phép truy cập vào /sign-in hoặc /sign-up
    }

    // **Tiếp Tục Xử Lý Các Routes Đã Bảo Vệ**
    const protectedRoutes = [
      "/dashboard",
      "/projects",
      "/settings",
      "/history",
      "/services",
      "/einvoice",
      "/uploads",
    ];

    const isProtectedRoute = protectedRoutes.some((route) =>
      pathname.startsWith(route),
    );

    if (isProtectedRoute) {
      // Thực hiện xác thực JWT
      const token = request.cookies.get("token")?.value;

      if (!token) {
        console.log("No token found in cookies.");
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }

      try {
        // Xác thực JWT bằng 'jose'
        await jwtVerify(token, secret, {
          algorithms: ["HS256"], // Đảm bảo thuật toán này phù hợp với cấu hình JWT của Strapi
        });
        return NextResponse.next();
      } catch (error: any) {
        console.error("Authentication error:", error.message);
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
    }
  }

  // Tiếp tục xử lý yêu cầu bình thường
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Áp dụng middleware cho tất cả các route trừ các tài nguyên tĩnh và subdomain 'cdn'
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
