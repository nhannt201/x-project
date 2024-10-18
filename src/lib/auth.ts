// src/lib/auth.ts

import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function getCurrentUser(): Promise<{ id: number }> {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { id: -1 };
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const encoder = new TextEncoder();
    const secret = encoder.encode(JWT_SECRET);

    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"], // Đảm bảo thuật toán này phù hợp với cấu hình JWT của Strapi
    });

    return payload as { id: number };
  } catch (error) {
    console.error("Error verifying JWT:", error);
    return { id: -1 };
  }
}
