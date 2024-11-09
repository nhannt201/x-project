"use server";

import axios from "axios";
import { delKey } from "@/lib/redis";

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

    return response.data;
  } catch (error) {
    console.error("Upload thất bại.", error);
  }
};

export const uploadFileStrapi = async (
  file: File,
  ref: string,
  refId: string,
  field: "thumbnail" | "avatar" | "favicon",
) => {
  const formData = new FormData();
  formData.append("files", file);
  formData.append("ref", ref);
  formData.append("refId", refId);
  formData.append("field", field);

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

    return response.data;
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
      const largeImage = data.formats.large.hash + data.formats.large.ext;
      const key = `thumbnail:${largeImage}`;
      await delKey(key);
    } else {
      console.error("Xóa tệp thất bại.", response.data);
    }
  } catch (error) {
    console.error("Xóa tệp thất bại.", error);
  }
};
