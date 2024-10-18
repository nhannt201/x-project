// src/services/gmailService.ts
import { TokenResponse } from "@/types/payment";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID!,
  process.env.GOOGLE_CLIENT_SECRET!,
  process.env.GOOGLE_REDIRECT_URI!
);

export function getAuthorizationUrl(): string {
  const authUrl = client.generateAuthUrl({
    access_type: "offline", // Yêu cầu refresh_token
    scope: [
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.labels",
      "https://www.googleapis.com/auth/gmail.modify",
    ],
    include_granted_scopes: true,
    prompt: "consent", // Đảm bảo luôn nhận được refresh_token
  });

  return authUrl;
}

export async function getTokens(code: string) {
  const r = await client.getToken(code);
  const tokens = r.tokens as TokenResponse;

  // Thiết lập tokens cho client
  client.setCredentials(tokens);

  return tokens;
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<TokenResponse> {
  client.setCredentials({ refresh_token: refreshToken });

  const r = await client.refreshAccessToken();
  const tokens = r.credentials as TokenResponse;

  return tokens;
}
