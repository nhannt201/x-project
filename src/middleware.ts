/* eslint-disable @typescript-eslint/no-explicit-any */
// src/middleware.ts

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

const encoder = new TextEncoder();
const secret = encoder.encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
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

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/settings",
    "/history/:path*",
    "/services",
    "/studio",
    "/einvoice/:path*",
  ],
};
