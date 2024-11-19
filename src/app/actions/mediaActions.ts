"use server";

import { getUserBasics } from "@/services/userServices";
import { MyMediaType } from "@/types/media";
import _last from "lodash/last";
import _split from "lodash/split";
import {
  getSignedUrlForPrivateFile,
  updateFileAcl,
} from "@/services/s3Services";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";
import { Page } from "@/types/page";

import { ComponentType, ImageType, LayoutResponsive } from "@/types/layout";
import { ImageData } from "@/types/strapi";
import _isEmpty from "lodash/isEmpty";
import _flatten from "lodash/flatten";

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

function isImageComponent(item: ComponentType) {
  return item.type === "image" && item.data;
}

function extractHashNames(obj: LayoutResponsive): string[] {
  const hashNames: string[] = [];

  function traverse(item: unknown) {
    if (Array.isArray(item)) {
      item.forEach(traverse);
    } else if (typeof item === "object" && item !== null) {
      const comp = item as ComponentType;
      if (isImageComponent(comp)) {
        const hashName = (comp.data as ImageType).hashName;
        if (hashName && hashName.length > 0) hashNames.push(hashName);
      }

      // Duyệt qua tất cả các thuộc tính của đối tượng một cách an toàn hơn
      Object.values(item).forEach((value) => {
        if (typeof value === "object" && value !== null) {
          traverse(value as ComponentType | ComponentType[]);
        }
      });
    }
  }

  traverse(obj);
  return hashNames;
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
  const mediaNeedToPrivate = publishedMedia.filter(
    (m) => !listPublishedId.includes(m.id),
  );

  // Cập nhật ACL cho media cần công khai
  const publishPromises = mediaNeedToPublish.map((m) =>
    updateFileAcl(m.hashName, "public-read"),
  );

  // Cập nhật ACL cho media cần giữ riêng tư
  const privatePromises = mediaNeedToPrivate.map((m) =>
    updateFileAcl(`${m.hash}${m.ext}`, "private"),
  );

  // Thực thi tất cả các cập nhật đồng thời
  await Promise.all([...publishPromises, ...privatePromises]);

  return listPublishedId;
}

export async function unPublishMediaOnPage(
  published_media: ImageData[] | null,
): Promise<number[]> {
  if (published_media === null) return [];

  const privatePromises = published_media.map((m) =>
    updateFileAcl(`${m.hash}${m.ext}`, "private"),
  );

  await Promise.all([...privatePromises]);

  return [];
}

export async function publishMediaOnWeb(
  pageList: Page[],
  mode: "private" | "public-read",
) {
  if (_isEmpty(pageList)) return;

  const publishedMedia = pageList
    .filter((p) => !_isEmpty(p.published_media))
    .map((p) => p.published_media);

  const listItems = _flatten(publishedMedia).filter(
    (p) => typeof p === "object" && p !== null,
  );
  const privatePromises = listItems.map((m) =>
    updateFileAcl(`${m.hash}${m.ext}`, mode),
  );

  await Promise.all([...privatePromises]);
}
