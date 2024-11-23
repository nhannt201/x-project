"use server";

import { UploadRefs } from "@/types/upload";
import {
  deleteFileStrapi,
  updateFileInfo,
  uploadFilesStrapi,
} from "@/services/uploadService";
import { getUserBasics } from "@/services/userServices";
import { getUserStorage } from "@/app/actions/usersActions";
import { decryptData } from "@/utils/rsaServerUtils";

export const uploadFiles = async (
  files: File[], // Mảng các tệp cần tải lên
  options?: {
    references?: UploadRefs;
  },
) => {
  const user = await getUserBasics();
  if (!user) return null;

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error("Bạn đã đạt đến giới hạn lưu trữ!");
  }

  return uploadFilesStrapi(files, options);
};

export const updateMediaInfo = async (
  fileId: number,
  dataEncoded: string,
): Promise<void> => {
  const user = await getUserBasics();
  if (!user) return;

  const storage = await getUserStorage();
  if (storage.isMaxStorage) {
    throw new Error("Bạn đã đạt đến giới hạn lưu trữ!");
  }

  const newFileData = decryptData(dataEncoded) as {
    name?: string;
    alternativeText?: string;
    caption?: string;
  };

  await updateFileInfo(fileId, newFileData);
};

export const deleteMedia = async (fileId: number) => {
  const user = await getUserBasics();
  if (!user) return;

  await deleteFileStrapi(fileId);
};
