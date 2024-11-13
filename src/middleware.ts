// src/middleware.ts

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Ensure JWT_SECRET is defined
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

const encoder = new TextEncoder();
const secret = encoder.encode(JWT_SECRET);

const isDev = process.env.NODE_ENV === "development";
const mainDomain = isDev ? "localhost" : process.env.MAIN_DOMAIN;

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const hostWithoutPort = host.split(":")[0].toLowerCase();

  const { pathname } = request.nextUrl;

  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    const url = request.nextUrl.clone();
    url.pathname = `/subdomain-handler${pathname}`;
    return NextResponse.rewrite(url);
  }

  const isCdnSubdomain = isDev
    ? hostWithoutPort === "cdn.localhost"
    : hostWithoutPort === `cdn.${mainDomain}`;

  if (isCdnSubdomain) {
    const url = request.nextUrl.clone();
    url.pathname = `/cdn-handler${pathname}`;
    if (isDev) {
      console.log(`CDN: ${process.env.CDN_URL!}${pathname}`);
    }
    return NextResponse.rewrite(url);
  }

  const isMainDomain = hostWithoutPort === mainDomain;
  if (!isMainDomain) {
    const regex = isDev
      ? /^(.+)\.localhost$/
      : new RegExp(`^(.+)\\.${mainDomain}$`);

    let subdomain = "";

    const match = hostWithoutPort.match(regex);
    if (match) {
      subdomain = match[1];
    } else {
      // Fallback if host is not a subdomain of the main domain
      subdomain = hostWithoutPort;
    }

    if (subdomain) {
      const originalPath = request.nextUrl.pathname;

      const url = request.nextUrl.clone();
      url.pathname = `/subdomain-handler`;
      url.searchParams.set("subdomain", subdomain);
      url.searchParams.set("path", originalPath);
      if (isDev) {
        console.log(`Domain: https://${subdomain}${originalPath}`);
      }
      return NextResponse.rewrite(url);
    }
  } else {
    // Routes related to authentication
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
          await jwtVerify(token, secret, {
            algorithms: ["HS256"],
          });
          console.log("Valid token. Redirecting to /projects.");
          return NextResponse.redirect(new URL("/projects", request.url));
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error(
              `Authentication error for auth routes: ${error.message}`,
            );
          } else {
            console.error("Unknown authentication error for auth routes.");
          }
        }
      }
    }

    // Protected routes that require authentication
    const protectedRoutes = [
      "/dashboard",
      "/projects",
      "/settings",
      "/history",
      "/services",
      "/einvoice",
    ];

    const isProtectedRoute = protectedRoutes.some((route) =>
      pathname.startsWith(route),
    );

    if (isProtectedRoute) {
      const token = request.cookies.get("token")?.value;
      if (!token) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }

      try {
        await jwtVerify(token, secret, {
          algorithms: ["HS256"],
        });
        return NextResponse.next();
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error(`Authentication error: ${error.message}`);
        } else {
          console.error("Unknown authentication error.");
        }
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|fonts/.*|images/.*|android-chrome-192x192.png|android-chrome-512x512.png|apple-touch-icon.png|favicon-16x16.png|favicon-32x32.png|site.webmanifest).*)",
  ],
};
