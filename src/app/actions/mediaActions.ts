"use server";

import { getUserBasics } from "@/services/userServices";
import { MyMediaType } from "@/types/media";
import _last from "lodash/last";
import _split from "lodash/split";
import { getSignedUrlForPrivateFile } from "@/services/s3Services";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";

export async function geMyMedia(): Promise<MyMediaType> {
  const user = await getUserBasics();
  if (!user)
    return {
      media: [],
      total_media_sizes: 0,
    };

  const { total_media_sizes, uploaded_media = [] } = user || {};
  if (uploaded_media === null) {
    return {
      media: [],
      total_media_sizes,
    };
  }
  const sortLatest = uploaded_media.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
  const media = await Promise.all(
    sortLatest.map(async (m) => {
      return {
        id: m.id,
        alternativeText: m.alternativeText,
        caption: m.caption,
        url: await getTempMediaUrl(m.url, 1800),
        thumbnail: m.formats?.thumbnail?.url
          ? await getTempMediaUrl(m.formats.thumbnail.url, 1800)
          : undefined,
        name: m.name,
        type: m.mime,
      };
    }),
  );

  return {
    media,
    total_media_sizes,
  };
}

export async function getTempMediaUrl(
  url: string | undefined,
  expiresIn: number = DEFAULT_EXPIRES_IN,
): Promise<string> {
  const key = _last(_split(url, "/"));
  if (!url || !key) return "#";

  return getSignedUrlForPrivateFile(key, expiresIn);
}
