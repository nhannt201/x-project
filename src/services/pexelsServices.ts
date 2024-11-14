"use server";

import { cookies } from "next/headers";
import axios from "axios";
import { PexelsImagesResponse } from "@/types/media";

export const getPexelsImages = async ({
  query,
  perPage,
  page,
}: {
  query: string;
  perPage: number;
  page: number;
}): Promise<PexelsImagesResponse | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const response = await axios.get(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`,
      {
        headers: {
          Authorization: process.env.PEXELS_KEY,
        },
      },
    );
    return response.data;
  } catch {
    return null;
  }
};

export const getPexelsCurated = async ({
  perPage,
  page,
}: {
  perPage: number;
  page: number;
}): Promise<PexelsImagesResponse | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const response = await axios.get(
      `https://api.pexels.com/v1/curated?per_page=${perPage}&page=${page}`,
      {
        headers: {
          Authorization: process.env.PEXELS_KEY,
        },
      },
    );
    return response.data;
  } catch {
    return null;
  }
};
