// src/app/actions/logoutActions.ts

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const logoutUser = async () => {
  // Xóa cookie 'token'
  const cookieStore = await cookies();
  cookieStore.set({
    name: "token",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0), // Ngày hết hạn đã qua
    sameSite: "strict",
  });

  // Chuyển hướng đến trang đăng nhập
  redirect("/sign-in");
};
