// src/app/api/auth/[...nextauth]/route.ts

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Strapi Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "email@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        try {
          const response = await axios.post(
            `${process.env.STRAPI_API_URL}/api/auth/local`,
            {
              identifier: credentials?.email,
              password: credentials?.password,
            }
          );

          const { jwt, user } = response.data;

          // Kiểm tra xem email đã được xác nhận chưa
          if (!user.confirmed) {
            throw new Error("Vui lòng xác nhận email trước khi đăng nhập.");
          }

          // Trả về đối tượng người dùng cùng với token
          return { ...user, token: jwt };
        } catch (error: any) {
          console.error(error.response?.data || error.message);
          throw new Error(
            error.response?.data?.message ||
              error.message ||
              "Đăng nhập thất bại."
          );
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 ngày
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.token;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.accessToken = token.accessToken as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin", // Tùy chỉnh trang đăng nhập
    // error: "/auth/error", // Trang xử lý lỗi (tuỳ chọn)
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
