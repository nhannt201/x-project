"use server";

import axios from "axios";

export const uploadFileStrapi = async (blob: Blob) => {
  const formData = new FormData();
  formData.append("files", blob, "screenshot.png");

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
      console.log("Xóa tệp thành công.");
    } else {
      console.error("Xóa tệp thất bại.", response.data);
    }
  } catch (error) {
    console.error("Xóa tệp thất bại.", error);
  }
};
