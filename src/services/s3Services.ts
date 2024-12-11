"use server";
import {
  GetObjectAclCommand,
  GetObjectCommand,
  PutObjectAclCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { delKey, getKey, setKey } from "@/lib/redis";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";
import { cookies } from "next/headers";
import { checkIsValidMyFile } from "@/actions/mediaActions";

import { checkUrlExist } from "@/utils/commonUltils";

const DEFAULT_MEDIA_URL = "https://cdn.uyu.vn/cache/image_unvailable.png";
// Khởi tạo S3Client một lần để tái sử dụng
const s3Client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  maxAttempts: 3, // Giảm số lần thử lại để tránh làm quá tải
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 10000,
    requestTimeout: 30000,
  }),
});

// Hàm callback khi phát hiện lỗi
// function onS3ErrorDetected(error: Error) {
//   console.error("S3 Error Detected:", error);
//
//   if (
//     error.name === "TimeoutError" ||
//     error.message.includes("Socket timed out")
//   ) {
//     console.log("Lỗi timeout hoặc endpoint không khả dụng!");
//     // Tự động thực hiện hành động khác
//     redirect("/maintenance");
//   }
// }
//
// // Thêm Middleware để xử lý lỗi
// s3Client.middlewareStack.add(
//   (next) => async (args) => {
//     try {
//       // Tiếp tục thực thi request
//       return await next(args);
//     } catch (error) {
//       // Gọi callback xử lý lỗi
//       onS3ErrorDetected(error as Error);
//       throw error; // Nếu cần, tiếp tục throw để thông báo lỗi cho caller
//     }
//   },
//   {
//     step: "finalizeRequest", // Xử lý lỗi sau khi request đã được gửi
//     name: "errorHandlerMiddleware",
//   },
// );

export const getSignedUrlForPrivateFile = async (
  fileKey: string,
  expiresIn: number = DEFAULT_EXPIRES_IN,
  isNoCache: boolean = false,
) => {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return DEFAULT_MEDIA_URL;
  }

  const isValidFile = await checkIsValidMyFile(fileKey);
  if (!isValidFile && !fileKey.startsWith("cover_thumbnail_")) {
    return DEFAULT_MEDIA_URL;
  }

  const params = {
    Bucket: process.env.S3_BUCKET_NAME as string,
    Key: fileKey,
  };

  // nocache.
  if (isNoCache) {
    const command = new GetObjectCommand(params);
    return getSignedUrl(s3Client, command, {
      expiresIn: expiresIn,
    });
  }

  const cacheKey = `user:${token}:media:signedUrl:${fileKey}`;
  const cachedData = await getKey(cacheKey);

  if (cachedData) {
    const { signedUrl } = JSON.parse(cachedData);
    const isValidUrl = await checkUrlExist(signedUrl);
    if (isValidUrl) {
      return signedUrl;
    }

    await delKey(cacheKey);
    await getSignedUrlForPrivateFile(fileKey, expiresIn);
  }

  const command = new GetObjectCommand(params);
  const signedUrl = await getSignedUrl(s3Client, command, {
    expiresIn: expiresIn,
  });

  // Đảm bảo signedUrl được làm mới trước khi cache hết hạn.
  await setKey(cacheKey, { signedUrl }, Math.round((expiresIn * 90) / 100));

  return signedUrl;
};

export const updateFileAcl = async (
  fileKey: string,
  aclType: "public-read" | "private" = "private",
) => {
  const command = new PutObjectAclCommand({
    Bucket: process.env.S3_BUCKET_NAME as string,
    Key: fileKey,
    ACL: aclType,
  });

  await s3Client.send(command);
};

export const checkIsPublicFile = async (fileName: string) => {
  const aclCommand = new GetObjectAclCommand({
    Bucket: process.env.S3_BUCKET_NAME as string,
    Key: fileName,
  });

  const aclResponse = await s3Client.send(aclCommand);

  const grants = aclResponse.Grants || [];
  return grants.some(
    (grant) =>
      grant.Grantee?.URI ===
        "http://acs.amazonaws.com/groups/global/AllUsers" &&
      grant.Permission === "READ",
  );
};
