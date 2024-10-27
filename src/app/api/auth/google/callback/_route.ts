// // src/app/api/auth/callback/_route.ts
// import { NextRequest, NextResponse } from "next/server";
// import { getTokens } from "@/services/gmailServices";
// import { updatePaymentTokens } from "@/services/paymentServices";
//
// interface TokenResponse {
//   access_token: string;
//   expires_in: number;
//   refresh_token: string;
//   scope: string;
//   token_type: string;
// }
//
// export async function GET(request: NextRequest) {
//   const url = new URL(request.url);
//   const code = url.searchParams.get("code");
//
//   if (!code) {
//     return NextResponse.json(
//       { error: "Missing authorization code" },
//       { status: 400 }
//     );
//   }
//
//   try {
//     const tokens: TokenResponse = await getTokens(code);
//     const { access_token, refresh_token } = tokens;
//
//     await updatePaymentTokens({ access_token, refresh_token, tokens });
//
//     return NextResponse.redirect(process.env.UYU_URL!);
//   } catch (error: any) {
//     console.error(
//       "Error exchanging code for tokens:",
//       error.response?.data || error.message
//     );
//     return NextResponse.json(
//       { error: "Failed to retrieve tokens" },
//       { status: 500 }
//     );
//   }
// }
