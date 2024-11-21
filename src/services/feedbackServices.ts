"use server";
import strapiApi from "../lib/strapiApi";
import { cookies } from "next/headers";

export const createFeedback = async (post: {
  userId: number;
  feedback: string;
}) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const response = await strapiApi.post("/feedbacks", {
    data: {
      feedback: post.feedback,
      users_permissions_user: post.userId,
    },
  });
  return response.data;
};
