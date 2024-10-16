import { refreshAccessToken } from "@/services/gmailServices";
import {
  getConfirmPayment,
  getPaymentTokens,
  updatePaymentTokens,
} from "@/services/paymentServices";
import { TokenResponse } from "@/types/payment";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const amount = searchParams.get("amount");
  const key = searchParams.get("key");

  if (key !== process.env.SERVER_INWORK_KEY) {
    return NextResponse.json(
      { status: "error", message: "Invalid or missing key" },
      { status: 401 }
    );
  }
  if (!code) {
    return NextResponse.json(
      { status: "error", message: "No code provided" },
      { status: 400 }
    );
  }

  const { data } = await getPaymentTokens();
  const accessToken = data.access_token;
  const refreshToken = data.refresh_token;

  if (!accessToken || !refreshToken) {
    console.error("Không có sẵn token để thực thi.");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const isValid = await getConfirmPayment(accessToken, code, amount);
    return NextResponse.json({ status: isValid });
  } catch (error: any) {
    if (error.response && error.response.status === 401) {
      // Access token hết hạn, thử làm mới
      try {
        const newTokens: TokenResponse = await refreshAccessToken(refreshToken);
        const newAccessToken = newTokens.access_token;

        console.error(
          "Gmail access token đã hết hạn, đang cố tạo lại và xác thực giao dịch."
        );

        await updatePaymentTokens({
          access_token: newAccessToken,
          refresh_token: newTokens.refresh_token,
        });

        const isValid = await getConfirmPayment(newAccessToken, code, amount);
        return NextResponse.json({ status: isValid });
      } catch (refreshError: any) {
        console.error(
          "Error refreshing access token:",
          refreshError.response?.data || refreshError.message
        );
        return NextResponse.json(
          { error: "Failed to refresh access token" },
          { status: 401 }
        );
      }
    } else {
      console.error(
        "Error fetching threads:",
        error.response?.data || error.message
      );
      return NextResponse.json(
        { error: "Failed to fetch threads" },
        { status: 500 }
      );
    }
  }
}
