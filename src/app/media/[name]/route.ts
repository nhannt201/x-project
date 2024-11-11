import { NextRequest, NextResponse } from "next/server";
import { getKey, setKey } from "@/lib/redis";
import { getS3ObjectStream } from "@/lib/s3";

export async function GET(
  req: NextRequest,
  { params }: { params: { name: string } },
) {
  const { name } = await params;

  try {
    const cacheKey = `media:cdn:${name}`;
    const cachedData = await getKey(cacheKey);

    if (cachedData) {
      const { buffer, contentType } = JSON.parse(cachedData);
      const mediaBuffer = Buffer.from(buffer, "base64");
      return new NextResponse(mediaBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
        },
      });
    }

    // Lấy stream từ S3
    const { stream, contentType } = await getS3ObjectStream(name);

    // Chuyển đổi stream thành buffer
    const chunks: Uint8Array[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    const mediaBuffer = Buffer.concat(chunks);

    // Lưu vào cache với cả dữ liệu media và Content-Type

    const data = {
      buffer: mediaBuffer.toString("base64"),
      contentType,
    };
    await setKey(cacheKey, data);

    return new NextResponse(mediaBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Media not found", error);
    return new NextResponse(null, {
      status: 404,
    });
  }
}
