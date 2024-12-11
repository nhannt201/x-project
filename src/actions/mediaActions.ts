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
import { sortLatestData } from "@/utils/commonUltils";
import { encryptHook } from "@/utils/clientEncryption";
import { verifyMyProject } from "@/actions/projectActions";
import { verifyMyPage } from "@/actions/pageActions";
import { getPage } from "@/services/pageServices";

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
  const media = await Promise.all(
    sortLatestData(uploaded_media).map(async (m) => {
      const isPublic = await checkIsPublicFile(m.hash + m.ext);
      return {
        id: m.id,
        alternativeText: m.alternativeText,
        caption: m.caption,
        url: await getTempMediaUrl(m.url, 3600 * 2),
        hashName: m.hash + m.ext,
        thumbnail: m.formats?.thumbnail?.url
          ? await getTempMediaUrl(m.formats.thumbnail.url, 3600 * 2)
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

export async function getMediaClient() {
  const data = await getMyMedia();
  return encryptHook(JSON.stringify(data), "my_media_client");
}

export async function getTempMediaUrl(
  url: string | undefined,
  expiresIn: number = DEFAULT_EXPIRES_IN,
  isNoCache: boolean = false,
): Promise<string> {
  const key = _last(_split(url, "/"));
  if (!url || !key) return "";

  return getSignedUrlForPrivateFile(key, expiresIn, isNoCache);
}

export async function getTempMediaUrlFromKey(
  key: string | undefined,
): Promise<string> {
  if (!key) return "";

  return getSignedUrlForPrivateFile(key);
}

async function getUserUploadedMedia() {
  const user = await getUserBasics();
  if (!user) return [];

  const { uploaded_media = [] } = user || {};
  if (uploaded_media === null) return [];

  return uploaded_media;
}

export async function checkIsValidMyFile(hashName: string) {
  const uploaded_media = await getUserUploadedMedia();
  const isValidMedia = uploaded_media.find(
    (m) =>
      m.hash + m.ext === hashName || "thumbnail_" + m.hash + m.ext === hashName,
  );
  return Boolean(isValidMedia);
}

export async function updateFilePublicStatus(
  media: MediaType,
  type: boolean,
): Promise<void> {
  const isValidFile = await checkIsValidMyFile(media.hashName);
  if (!isValidFile) {
    throw new Error("Bạn không có quyền thực hiện hành động này!");
  }

  await updateFileAcl(media.hashName, type ? "public-read" : "private");
}

export async function publishMediaOnPage(pageData: Page) {
  const { data: component, thumbnail, avatar } = pageData;

  const metaThumbnailHashName = [];
  if (thumbnail?.url) {
    metaThumbnailHashName.push(thumbnail.hash + thumbnail.ext);
  }
  if (avatar?.url) {
    metaThumbnailHashName.push(avatar.hash + avatar.ext);
  }

  const userMedia = await getUserUploadedMedia();
  const hashNames = [...extractHashNames(component), ...metaThumbnailHashName];
  const mediaToPublish = userMedia.filter((m) =>
    hashNames.includes(m.hash + m.ext),
  );

  // Cập nhật ACL cho media cần công khai
  const publishPromises = mediaToPublish.map((m) =>
    updateFileAcl(m.hash + m.ext, "public-read"),
  );

  await Promise.all([...publishPromises]);
}

export async function getThumbnailPage(
  projectDocId: string,
  pageDocId: string,
) {
  const isMyProject = await verifyMyProject(projectDocId);
  if (!isMyProject) {
    throw new Error(
      `Bạn không có quyền thực hiện hành động này!. Tham chiếu website: ${projectDocId}`,
    );
  }

  const isMyPage = await verifyMyPage(projectDocId, pageDocId);
  if (!isMyPage) {
    throw new Error(
      `Bạn không có quyền nhân bản trang này!. Tham chiếu page: ${pageDocId}`,
    );
  }

  const params = {
    populate: {
      thumbnail: true,
      avatar: true,
    },
    fields: ["publishedAt"],
  };
  const currentPage = await getPage(pageDocId, params);
  const { thumbnail, avatar } = currentPage.data;
  return {
    thumbnailUrl: thumbnail === null ? "" : thumbnail.url,
    avatarUrl: avatar === null ? "" : avatar.url,
  };
}
