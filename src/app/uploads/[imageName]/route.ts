import { NextRequest, NextResponse } from "next/server";
import strapiApi from "@/lib/strapiApi";
import { getKey, setKey } from "@/lib/redis";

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
        responseType: "arraybuffer",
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
    return new NextResponse(null, {
      status: 404,
    });
  }
}
