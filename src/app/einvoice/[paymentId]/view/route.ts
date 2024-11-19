import "server-only";
import { checkAccessPayment } from "@/app/actions/paymentActions";
import ehoadonConfig from "@/utils/ehoadonConfig";
import { execCommand } from "ehoadon-bkav";
import { CommandDataInquiry } from "ehoadon-bkav/dist/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> },
) {
  try {
    const { paymentId } = (await params) || {};

    if (!paymentId || typeof paymentId !== "string") {
      return NextResponse.json(
        { message: "paymentId is required and must be a string" },
        { status: 400 },
      );
    }

    const hasPermission = await checkAccessPayment(paymentId);
    if (!hasPermission) {
      return NextResponse.json(
        { message: "Bạn không có quyền truy cập vào thông tin này!" },
        { status: 403 },
      );
    }

    const getInvoicePDF: CommandDataInquiry = {
      CmdType: 808,
      CommandObject: paymentId,
    };

    const jsonDataResult = await execCommand(ehoadonConfig, getInvoicePDF);
    const eHoadonData = JSON.parse(jsonDataResult.data.Object);
    const base64PDF = eHoadonData.PDF;
    const binaryData = Buffer.from(base64PDF, "base64");

    // Đặt header để trình duyệt nhận diện và hiển thị file PDF
    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="HD_GTGT_${paymentId}.pdf"`,
    });

    // Trả về dữ liệu binary của PDF dưới dạng response
    return new NextResponse(binaryData, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Error while downloading PDF:", error);
    return NextResponse.json(
      { message: "Hóa đơn bạn đang tìm không tồn tại" },
      { status: 404 },
    );
  }
}
