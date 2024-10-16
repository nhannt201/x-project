export interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  token_type: string;
}

export interface PaymentConfig {
  bank_number: string;
  bank_name: string;
  amounts: { value: number; label: string }[];
  countdown_seconds: number;
}
