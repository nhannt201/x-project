import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { Readable } from "stream";

const s3Client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
});

export const getS3ObjectStream = async (key: string) => {
  try {
    const params = {
      Bucket: process.env.S3_BUCKET_NAME as string,
      Key: key,
    };

    const command = new GetObjectCommand(params);
    const data = await s3Client.send(command);

    if (data.Body instanceof Readable) {
      return {
        stream: data.Body,
        contentType: data.ContentType || "application/octet-stream",
      };
    } else {
      throw new Error("Unexpected data type received from S3");
    }
  } catch (error) {
    console.error("Error fetching image from S3:", error);
    throw error;
  }
};
