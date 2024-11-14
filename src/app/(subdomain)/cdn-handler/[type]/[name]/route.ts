import { NextRequest, NextResponse } from "next/server";
import { getKey, setKey } from "@/lib/redis";
import { getS3ObjectStream } from "@/lib/s3";

const VALID_MEDIA_TYPES = ["images", "video", "audio", "media"];
const MAX_CACHE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
const TIME_CACHE = 3600; // Cache 1h.

interface RouteParams {
  type: string;
  name: string;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<RouteParams> },
) {
  const { type, name } = await params;

  // Kiểm tra sự hợp lệ của `type` và `name`
  if (!VALID_MEDIA_TYPES.includes(type) || !name || name.trim() === "") {
    return new NextResponse(null, {
      status: 404,
    });
  }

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

    if (mediaBuffer.length < MAX_CACHE_SIZE) {
      const data = {
        buffer: mediaBuffer.toString("base64"),
        contentType,
      };
      await setKey(cacheKey, JSON.stringify(data), TIME_CACHE);
    }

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
