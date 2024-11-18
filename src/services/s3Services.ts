"use server";
import {
  S3Client,
  GetObjectCommand,
  PutObjectAclCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getKey, setKey } from "@/lib/redis";

// const endpointTest = "https://cdn.uyu.vn"; // s3-hcm5-r1.longvan.net // cdn.uyu.vn

const getS3Client = () => {
  return new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    maxAttempts: 10,
    // logger: console,
  });
};

export const getSignedUrlForPrivateFile = async (
  fileKey: string,
  expiresIn: number = 3600,
) => {
  const params = {
    Bucket: process.env.S3_BUCKET_NAME as string,
    Key: fileKey,
  };
  const cacheKey = `media:cdn:self:private:${fileKey}`;
  const cachedData = await getKey(cacheKey);

  if (cachedData) {
    const { signedUrl } = JSON.parse(cachedData);
    return signedUrl;
  }
  const command = new GetObjectCommand(params);
  const signedUrl = await getSignedUrl(getS3Client(), command, {
    expiresIn: expiresIn,
  });

  await setKey(cacheKey, { signedUrl }, expiresIn);

  return signedUrl;
};

export const updateFileAcl = async (
  fileKey: string,
  aclType: "public-read" | "private" = "private",
) => {
  try {
    const command = new PutObjectAclCommand({
      Bucket: process.env.S3_BUCKET_NAME as string,
      Key: fileKey,
      ACL: aclType,
    });

    await getS3Client().send(command);
  } catch (error) {
    console.error("Lỗi khi thay đổi quyền:", error);
  }
};
