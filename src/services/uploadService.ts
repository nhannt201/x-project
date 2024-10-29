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
