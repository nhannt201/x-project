"use server";

import axios from "axios";
import { delKey } from "@/lib/redis";
import {
  getUserMediaAction,
  updateUserMediaAction,
} from "@/app/actions/usersActions";
import _isPlainObject from "lodash/isPlainObject";
import _reduce from "lodash/reduce";
import { Formats, ImageData, UploadedFileData } from "@/types/strapi";
import { UploadRefs } from "@/types/upload";
import _head from "lodash/head";
import _includes from "lodash/includes";
import _truncate from "lodash/truncate";
import { deleteUserCache } from "@/services/userServices";
import { allowedExtensions, allowedFileTypes } from "@/utils/constant";

const MAX_BODY_UPLOAD = 50; // 50MB

export const uploadBlobFileStrapi = async (
  blob: Blob,
  name: string = "thumbnail",
) => {
  const isTypeAllowed = allowedFileTypes.includes(blob.type);

  if (!isTypeAllowed) {
    throw new Error(`Định dạng không được hỗ trợ`);
  }

  const MAX_SIZE = MAX_BODY_UPLOAD * 1024 * 1024; // 50MB tính bằng bytes

  if (blob.size > MAX_SIZE) {
    throw new Error("Dung lượng tải lên tệp vượt quá kích thước cho phép!");
  }

  const formData = new FormData();
  formData.append("files", blob, `${name}.png`);

  try {
    const response = await axios.post(
      `${process.env.STRAPI_API_URL}/api/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );

    const data = _head(response.data) as ImageData;
    const currentUserMedia = await getUserMediaAction();
    if (currentUserMedia) {
      const thumbnailFormatSize = data.formats.thumbnail?.size || 0;
      const totalNewSizes = data.size + thumbnailFormatSize;

      await updateUserMediaAction(currentUserMedia.id, {
        uploaded_media: [...currentUserMedia.uploaded_media, data.id],
        total_media_sizes: currentUserMedia.total_media_sizes + totalNewSizes,
      });
    }

    return data;
  } catch (error) {
    console.error("Upload thất bại.", error);
  }
};

export const uploadFilesStrapi = async (
  files: File[], // Mảng các tệp cần tải lên
  options?: {
    references?: UploadRefs;
  },
) => {
  const invalidFiles = files.filter((file) => {
    const isTypeAllowed = allowedFileTypes.includes(file.type);
    const isExtensionAllowed = allowedExtensions.some((ext) =>
      file.name.toLowerCase().endsWith(ext),
    );
    return !isTypeAllowed || !isExtensionAllowed;
  });

  if (invalidFiles.length > 0) {
    const invalidFileNames = invalidFiles.map((file) => file.name).join(", ");
    throw new Error(`Các tệp sau không được phép tải lên: ${invalidFileNames}`);
  }

  // Tính tổng kích thước của các tệp
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);
  const MAX_SIZE = MAX_BODY_UPLOAD * 1024 * 1024; // 50MB tính bằng bytes

  if (totalSize > MAX_SIZE) {
    throw new Error(
      "Tổng dung lượng tải lên tệp vượt quá kích thước cho phép.",
    );
  }

  const formData = new FormData();

  // Thêm từng tệp vào FormData với khóa "files"
  files.forEach((file) => {
    formData.append("files", file);
  });

  // Nếu các thông tin bổ sung được cung cấp, thêm chúng vào FormData
  const { references } = options || {};
  if (
    _isPlainObject(references) &&
    references &&
    references.ref &&
    references.refId &&
    references.field
  ) {
    formData.append("ref", references.ref);
    formData.append("refId", references.refId);
    formData.append("field", references.field);
  }

  try {
    const response = await axios.post(
      `${process.env.STRAPI_API_URL}/api/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );

    const uploadedFiles: UploadedFileData[] = response.data;

    // Sử dụng Lodash để tính toán tổng kích thước và thu thập các ID media mới
    const { totalNewSizes, newUploadedMediaIds } = _reduce(
      uploadedFiles,
      (acc, fileData) => {
        const { size, id, formats = {} } = fileData;
        const { thumbnail } = (formats as Formats) || {};
        const thumbnailFormatSize = thumbnail?.size || 0;
        acc.newUploadedMediaIds.push(id);
        acc.totalNewSizes += size + thumbnailFormatSize;

        return acc;
      },
      { totalNewSizes: 0, newUploadedMediaIds: [] as number[] },
    );

    try {
      const currentUserMedia = await getUserMediaAction();
      if (currentUserMedia && totalNewSizes > 0) {
        await updateUserMediaAction(currentUserMedia.id, {
          uploaded_media: [
            ...currentUserMedia.uploaded_media,
            ...newUploadedMediaIds,
          ],
          total_media_sizes: currentUserMedia.total_media_sizes + totalNewSizes,
        });
      }
    } catch (mediaUpdateError) {
      console.error("Cập nhật media người dùng thất bại.", mediaUpdateError);
    }

    return uploadedFiles;
  } catch (error) {
    console.error("Upload thất bại.", error);
  }
};

export const updateFileInfo = async (
  fileId: number,
  newFileData: { name?: string; alternativeText?: string; caption?: string },
): Promise<void> => {
  const currentUserMedia = await getUserMediaAction();
  if (!currentUserMedia) {
    throw new Error("Không có tệp để cập nhật lúc này!");
  }

  const isValidFile = _includes(currentUserMedia.uploaded_media, fileId);
  if (!isValidFile) {
    throw new Error("Bạn không có quyền sửa tệp này.");
  }

  const name = _truncate(newFileData.name, {
    length: 200,
  });
  const alternativeText = _truncate(newFileData.alternativeText, {
    length: 300,
  });
  const caption = _truncate(newFileData.caption, { length: 300 });

  const formData = new FormData();
  formData.append(
    "fileInfo",
    JSON.stringify({ name, alternativeText, caption }),
  );

  try {
    await axios.post(
      `${process.env.STRAPI_API_URL}/api/upload?id=${fileId}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );

    await deleteUserCache();
  } catch (error) {
    console.error("Cập nhật thất bại.", error);
  }
};

export const uploadFileStrapi = async (file: File, refs: UploadRefs) => {
  const isTypeAllowed = allowedFileTypes.includes(file.type);
  const isExtensionAllowed = allowedExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext),
  );

  if (!isTypeAllowed || !isExtensionAllowed) {
    throw new Error(`Định dạng tệp không được hỗ trợ: ${file.name}`);
  }

  const MAX_SIZE = MAX_BODY_UPLOAD * 1024 * 1024;

  if (file.size > MAX_SIZE) {
    throw new Error("Dung lượng tải lên tệp vượt quá kích thước cho phép!");
  }

  const formData = new FormData();

  formData.append("files", file);
  if (refs) {
    formData.append("ref", refs.ref);
    formData.append("refId", refs.refId);
    formData.append("field", refs.field);
  }

  try {
    const response = await axios.post(
      `${process.env.STRAPI_API_URL}/api/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );

    const uploadedFile: ImageData = response.data[0];

    const { size, id, formats = {} } = uploadedFile;
    const thumbnailFormatSize = (formats as Formats).thumbnail?.size || 0;
    const totalNewSizes = size + thumbnailFormatSize;
    const newUploadedMediaIds = [id];

    const currentUserMedia = await getUserMediaAction();
    if (currentUserMedia) {
      await updateUserMediaAction(currentUserMedia.id, {
        uploaded_media: [
          ...currentUserMedia.uploaded_media,
          ...newUploadedMediaIds,
        ],
        total_media_sizes: currentUserMedia.total_media_sizes + totalNewSizes,
      });
    }

    return uploadedFile;
  } catch (error) {
    console.error("Upload thất bại.", error);
  }
};

export const deleteFileStrapi = async (fileId: number) => {
  const currentUserMedia = await getUserMediaAction();
  if (!currentUserMedia) {
    throw new Error("Không có tệp để xóa vào lúc này!");
  }

  const isValidFile = _includes(currentUserMedia.uploaded_media, fileId);
  if (!isValidFile) {
    throw new Error("Bạn không có quyền xóa tệp này.");
  }

  try {
    const response = await axios.delete(
      `${process.env.STRAPI_API_URL}/api/upload/files/${fileId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
        },
      },
    );

    if (response.status === 200) {
      const data = response.data;
      const imageName = data.hash + data.ext;
      const key = `media:cdn:${imageName}`;
      const keyThumbnail = `media:cdn:thumbnail_${imageName}`;
      await delKey(key);
      await delKey(keyThumbnail);
      await deleteUserCache();

      const thumbnailFormatSize = data.thumbnail?.size || 0;
      const totalNewSizes = data.size + thumbnailFormatSize;

      const newTotalSizes = currentUserMedia.total_media_sizes - totalNewSizes;

      const newUserMedia = await getUserMediaAction();
      if (!newUserMedia) return;

      const isEmptyMedia =
        newUserMedia.uploaded_media === null ||
        newUserMedia.uploaded_media.length === 0;

      await updateUserMediaAction(newUserMedia.id, {
        total_media_sizes: isEmptyMedia ? 0 : newTotalSizes,
      });
    } else {
      console.error("Xóa tệp thất bại.", response.data);
    }
  } catch (error) {
    console.error("Xóa tệp thất bại.", error);
  }
};
