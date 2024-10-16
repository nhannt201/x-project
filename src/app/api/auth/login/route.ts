// src/app/api/auth/login/route.ts
import { getAuthorizationUrl } from "@/services/gmailServices";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const authUrl = getAuthorizationUrl();
  return NextResponse.redirect(authUrl);
}
