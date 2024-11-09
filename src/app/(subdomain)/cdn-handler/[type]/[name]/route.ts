import { NextRequest, NextResponse } from "next/server";
import { getKey, setKey } from "@/lib/redis";
import strapiApi from "@/lib/strapiApi";

const VALID_TYPES = ["images", "uploads"]; // Thêm các loại khác nếu cần

export async function GET(
  req: NextRequest,
  { params }: { params: { type: string; name: string } },
) {
  const { type, name } = await params;

  // Kiểm tra sự hợp lệ của `type` và `name`
  if (!VALID_TYPES.includes(type) || !name || name.trim() === "") {
    return new NextResponse(null, {
      status: 404,
    });
  }

  try {
    const key = `thumbnail:cdn:${name}`;
    const cachedImage = await getKey(key);
    if (cachedImage) {
      const imageBuffer = Buffer.from(cachedImage, "base64");
      return new NextResponse(imageBuffer, {
        status: 200,
        headers: {
          "Content-Type": "image/png",
        },
      });
    }

    const response = await strapiApi.get(
      `${process.env.STRAPI_API_URL}/uploads/${name}`,
      {
        responseType: "arraybuffer",
      },
    );

    const imageBuffer = Buffer.from(response.data, "binary");
    const imageBase64 = imageBuffer.toString("base64");
    await setKey(key, imageBase64);

    const contentType = response.headers["content-type"];
    return new NextResponse(response.data, {
      status: response.status,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Error in cdn-handler:", error);
    return new NextResponse(null, {
      status: 404,
    });
  }
}
