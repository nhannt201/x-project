import crypto from "crypto";

const algorithm = "aes-256-cbc";

export function encryptHook(text: string, key: string): string {
  // Tạo key từ khóa nhập vào, đảm bảo độ dài đúng
  const keyBuffer = crypto.createHash("sha256").update(key).digest();

  // Tạo IV ngẫu nhiên
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  // Kết hợp IV và ciphertext để sử dụng trong giải mã
  return btoa(iv.toString("hex") + ":" + encrypted);
}

export function decryptHook(encryptedData: string, key: string): string {
  const keyBuffer = crypto.createHash("sha256").update(key).digest();

  // Tách IV và ciphertext
  const parts = atob(encryptedData).split(":");
  if (parts.length !== 2) {
    throw new Error("Định dạng dữ liệu được mã hóa không hợp lệ");
  }
  const iv = Buffer.from(parts[0], "hex");
  const encryptedText = parts[1];

  const decipher = crypto.createDecipheriv(algorithm, keyBuffer, iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
