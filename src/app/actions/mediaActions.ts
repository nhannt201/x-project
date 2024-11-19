"use server";

import { getUserBasics } from "@/services/userServices";
import { MediaType, MyMediaType } from "@/types/media";
import _last from "lodash/last";
import _split from "lodash/split";
import {
  checkIsPublicFile,
  getSignedUrlForPrivateFile,
  updateFileAcl,
} from "@/services/s3Services";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";
import { Page } from "@/types/page";

import { extractHashNames } from "@/utils/publishUltils";

export async function getMyMedia(): Promise<MyMediaType> {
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
      const isPublic = await checkIsPublicFile(m.hash + m.ext);
      return {
        id: m.id,
        alternativeText: m.alternativeText,
        caption: m.caption,
        url: await getTempMediaUrl(m.url, 1800),
        hashName: m.hash + m.ext,
        thumbnail: m.formats?.thumbnail?.url
          ? await getTempMediaUrl(m.formats.thumbnail.url, 1800)
          : undefined,
        name: m.name,
        type: m.mime,
        isPublic,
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

export async function updateFilePublicStatus(
  media: MediaType,
  type: boolean,
): Promise<void> {
  await updateFileAcl(media.hashName, type ? "public-read" : "private");
}

export async function publishMediaOnPage(pageData: Page): Promise<number[]> {
  const { data: component, published_media = [], thumbnail, avatar } = pageData;
  const publishedMedia = published_media ?? [];
  const oldPublishedMediaIds = new Set(publishedMedia.map((m) => m.id));

  const metaThumbnailHashName = [];
  if (thumbnail?.url) {
    metaThumbnailHashName.push(thumbnail.hash + thumbnail.ext);
  }
  if (avatar?.url) {
    metaThumbnailHashName.push(avatar.hash + avatar.ext);
  }

  const userMedia = await getMyMedia();
  const hashNames = [...extractHashNames(component), ...metaThumbnailHashName];
  const mediaToPublish = userMedia.media.filter((m) =>
    hashNames.includes(m.hashName),
  );
  const listPublishedId = mediaToPublish.map((m) => m.id);

  // Xác định media cần công khai (public-read) và media cần giữ riêng tư (private)
  const mediaNeedToPublish = mediaToPublish.filter(
    (m) => !oldPublishedMediaIds.has(m.id),
  );

  // const mediaNeedToPrivate = publishedMedia.filter(
  //   (m) => !listPublishedId.includes(m.id),
  // );

  // Cập nhật ACL cho media cần công khai
  const publishPromises = mediaNeedToPublish.map((m) =>
    updateFileAcl(m.hashName, "public-read"),
  );

  // Cập nhật ACL cho media cần giữ riêng tư
  // const privatePromises = mediaNeedToPrivate.map((m) =>
  //   updateFileAcl(`${m.hash}${m.ext}`, "private"),
  // );

  // Thực thi tất cả các cập nhật đồng thời
  await Promise.all([...publishPromises]);

  return listPublishedId;
}

// Để người dùng chủ động tự quản lý, không auto.
// export async function unPublishMediaOnPage(
//   published_media: ImageData[] | null,
//   page_layouts: Page[],
// ): Promise<number[]> {
//   if (published_media === null) return [];
//
//   const listPublishedMediaOnWeb = getAllPublicMediaOnWeb(page_layouts);
//   const listPublishedMediaWebIds = listPublishedMediaOnWeb.map((p) => p.id);
//
//   const listMediaToPrivate = published_media.filter(
//     (p) => !listPublishedMediaWebIds.includes(p.id),
//   );
//
//   const privatePromises = listMediaToPrivate.map((m) =>
//     updateFileAcl(`${m.hash}${m.ext}`, "private"),
//   );
//
//   console.log(listMediaToPrivate, "unpublish");
//
//   await Promise.all([...privatePromises]);
//
//   return [];
// }
//
// export async function publishMediaOnWeb(
//   pageList: Page[],
//   mode: "private" | "public-read",
// ) {
//   const listItems = getAllPublicMediaOnWeb(pageList);
//   const privatePromises = listItems.map((m) =>
//     updateFileAcl(`${m.hash}${m.ext}`, mode),
//   );
//
//   await Promise.all([...privatePromises]);
// }
