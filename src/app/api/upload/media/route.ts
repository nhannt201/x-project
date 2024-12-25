import { NextResponse } from "next/server";
import { getUserBasics } from "@/services/userServices";
import { getUserStorage } from "@/actions/usersActions";
import { UploadRefs } from "@/types/upload";
import { uploadFilesStrapi } from "@/services/uploadService";

export async function POST(req: Request) {
  try {
    const user = await getUserBasics();
    if (!user) {
      return NextResponse.json(
        { error: "Người dùng chưa đăng nhập" },
        { status: 401 },
      );
    }

    const storage = await getUserStorage();
    if (storage.isMaxStorage) {
      return NextResponse.json(
        { error: "Bạn đã đạt đến giới hạn lưu trữ!" },
        { status: 400 },
      );
    }

    const body = await req.formData();
    const files = body.getAll("files") as File[];
    const references = JSON.parse(
      body.get("references") as string,
    ) as UploadRefs;

    const result = await uploadFilesStrapi(files, { references });
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Đã xảy ra lỗi" },
      { status: 500 },
    );
  }
}
