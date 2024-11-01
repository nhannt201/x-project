import { NextRequest, NextResponse } from "next/server";
import strapiApi from "@/lib/strapiApi";
import { getKey, setKey } from "@/lib/redis";
import path from "node:path";
import * as fs from "node:fs";

export async function GET(
  req: NextRequest,
  { params }: { params: { imageName: string } },
) {
  try {
    const { imageName } = (await params) || {};

    const key = `thumbnail:${imageName}`;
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
      `${process.env.STRAPI_API_URL}/uploads/${imageName}`,
      {
        responseType: "arraybuffer", // Lấy dữ liệu dưới dạng buffer để xử lý binary
      },
    );

    const imageBuffer = Buffer.from(response.data, "binary");
    const imageBase64 = imageBuffer.toString("base64");
    await setKey(key, imageBase64);

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
      },
    });
  } catch (error) {
    const imagePath = path.join(
      process.cwd(),
      "public",
      "images",
      "default_web_thumbnail.png",
    );
    console.error("Error while get image from strapi:", error);
    const imageBuffer = fs.readFileSync(imagePath);
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
      },
    });
  }
}
