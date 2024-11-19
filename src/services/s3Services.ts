"use server";
import {
  GetObjectAclCommand,
  GetObjectCommand,
  PutObjectAclCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getKey, setKey } from "@/lib/redis";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";
import { cookies } from "next/headers";

const getS3Client = () => {
  return new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    maxAttempts: 10,
    requestHandler: new NodeHttpHandler({
      connectionTimeout: 30000,
      requestTimeout: 30000,
    }),
  });
};

export const getSignedUrlForPrivateFile = async (
  fileKey: string,
  expiresIn: number = DEFAULT_EXPIRES_IN,
) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const params = {
    Bucket: process.env.S3_BUCKET_NAME as string,
    Key: fileKey,
  };
  const cacheKey = `user:${token}:media:signedUrl:${fileKey}`;
  const cachedData = await getKey(cacheKey);

  if (cachedData) {
    const { signedUrl } = JSON.parse(cachedData);
    return signedUrl;
  }
  const command = new GetObjectCommand(params);
  const signedUrl = await getSignedUrl(getS3Client(), command, {
    expiresIn: expiresIn,
  });

  await setKey(cacheKey, { signedUrl }, Math.round((3600 * 80) / 100)); // Đảm bảo signedUrl được làm mới trước khi cache hết hạn.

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

export const checkIsPublicFile = async (fileName: string) => {
  try {
    const aclCommand = new GetObjectAclCommand({
      Bucket: process.env.S3_BUCKET_NAME as string,
      Key: fileName,
    });

    const aclResponse = await getS3Client().send(aclCommand);

    const grants = aclResponse.Grants || [];
    return grants.some(
      (grant) =>
        grant.Grantee?.URI ===
          "http://acs.amazonaws.com/groups/global/AllUsers" &&
        grant.Permission === "READ",
    );
  } catch (error) {
    console.error("Error checking file access:", error);

    return false;
  }
};
