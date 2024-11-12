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
import { UploadOptions } from "@/types/upload";
import _head from "lodash/head";

export const uploadBlobFileStrapi = async (
  blob: Blob,
  name: string = "thumbnail",
) => {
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
  options: UploadOptions, // Thông tin bổ sung tùy chọn
) => {
  const formData = new FormData();

  // Thêm từng tệp vào FormData với khóa "files"
  files.forEach((file) => {
    formData.append("files", file);
  });

  // Nếu các thông tin bổ sung được cung cấp, thêm chúng vào FormData
  if (
    _isPlainObject(options) &&
    options.ref &&
    options.refId &&
    options.field
  ) {
    formData.append("ref", options.ref);
    formData.append("refId", options.refId);
    formData.append("field", options.field);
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

    // Nếu có thông tin ref, tiến hành cập nhật media người dùng
    if (
      _isPlainObject(options) &&
      options.ref &&
      options.refId &&
      options.field
    ) {
      // Sử dụng Lodash để tính toán tổng kích thước và thu thập các ID media mới
      const { totalNewSizes, newUploadedMediaIds } = _reduce(
        uploadedFiles,
        (acc, fileData) => {
          const { size, id, formats = {} } = fileData;
          const thumbnailFormatSize = (formats as Formats).thumbnail?.size || 0;
          acc.newUploadedMediaIds.push(id);
          acc.totalNewSizes += size + thumbnailFormatSize;
          return acc;
        },
        { totalNewSizes: 0, newUploadedMediaIds: [] as number[] },
      );

      try {
        const currentUserMedia = await getUserMediaAction();
        if (currentUserMedia) {
          await updateUserMediaAction(currentUserMedia.id, {
            uploaded_media: [
              ...currentUserMedia.uploaded_media,
              ...newUploadedMediaIds,
            ],
            total_media_sizes:
              currentUserMedia.total_media_sizes + totalNewSizes,
          });
        }
      } catch (mediaUpdateError) {
        console.error("Cập nhật media người dùng thất bại.", mediaUpdateError);
      }
    }

    return uploadedFiles;
  } catch (error) {
    console.error("Upload thất bại.", error);
  }
};

// uploadFileStrapi.ts
export const uploadFileStrapi = async (file: File, options: UploadOptions) => {
  const formData = new FormData();

  formData.append("files", file);
  if (options) {
    formData.append("ref", options.ref);
    formData.append("refId", options.refId);
    formData.append("field", options.field);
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
      await delKey(key);

      const currentUserMedia = await getUserMediaAction();
      if (currentUserMedia) {
        const thumbnailFormatSize = data.thumbnail?.size || 0;
        const totalNewSizes = data.size + thumbnailFormatSize;

        await updateUserMediaAction(currentUserMedia.id, {
          total_media_sizes: currentUserMedia.total_media_sizes - totalNewSizes,
        });
      }
    } else {
      console.error("Xóa tệp thất bại.", response.data);
    }
  } catch (error) {
    console.error("Xóa tệp thất bại.", error);
  }
};
