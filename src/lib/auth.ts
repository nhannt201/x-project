// src/lib/auth.ts

import { cookies } from "next/headers";
import { jwtVerify } from "jose";

interface User {
  id: string;
  email: string;
  username?: string;
}

/**
 * Lấy thông tin người dùng hiện tại từ cookie JWT.
 *
 * @returns Thông tin người dùng hoặc null nếu chưa đăng nhập/invalid token
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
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

    const user: User = {
      id: payload.sub as string,
      email: payload.email as string,
      username: payload.username as string | undefined,
    };

    return user;
  } catch (error) {
    console.error("Error verifying JWT:", error);
    return null;
  }
}
