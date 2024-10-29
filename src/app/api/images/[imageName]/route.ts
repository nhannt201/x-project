import { NextRequest, NextResponse } from "next/server";
import strapiApi from "@/utils/strapiApi";

export async function GET(
  req: NextRequest,
  { params }: { params: { imageName: string } },
) {
  try {
    const { imageName } = (await params) || {};
    const response = await strapiApi.get(
      `${process.env.STRAPI_API_URL}/uploads/${imageName}`,
      {
        responseType: "arraybuffer", // Lấy dữ liệu dưới dạng buffer để xử lý binary
      },
    );

    const imageBuffer = Buffer.from(response.data, "binary");

    // Trả về ảnh với header MIME phù hợp
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
      },
    });
  } catch (error) {
    console.error("Error while get image from strapi:", error);
    return NextResponse.json(
      { message: "Hình ảnh bạn đang tìm không tồn tại" },
      { status: 404 },
    );
  }
}
