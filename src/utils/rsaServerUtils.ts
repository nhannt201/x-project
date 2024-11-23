import "server-only";
import { createDecipheriv, privateDecrypt } from "node:crypto";
import path from "path";
import { readFileSync } from "fs";

const privateKeyPath = path.join(process.cwd(), "src/keys/private.pem");
const privateKey = readFileSync(privateKeyPath, "utf8");

type EncryptedPackage = {
  encryptedKey: string;
  encryptedData: string;
  iv: string;
};

export function decryptData(dataEncode: string): object {
  const encodeBase64: EncryptedPackage = JSON.parse(atob(dataEncode));

  const { encryptedKey, encryptedData, iv } = encodeBase64;

  // Kiểm tra tính hợp lệ trước khi giải mã
  const base64Regex = /^[A-Za-z0-9+/=]+$/;
  if (
    !base64Regex.test(encryptedKey) ||
    !base64Regex.test(encryptedData) ||
    !base64Regex.test(iv)
  ) {
    throw new Error("Dữ liệu mã hóa không hợp lệ.");
  }

  const encryptedKeyBuffer = Buffer.from(encryptedKey, "base64");
  const encryptedDataBuffer = Buffer.from(encryptedData, "base64");
  const ivBuffer = Buffer.from(iv, "base64");

  // Giải mã khóa AES bằng RSA
  const aesKey = privateDecrypt(privateKey, encryptedKeyBuffer);

  // Giải mã dữ liệu bằng AES
  const decipher = createDecipheriv("aes-256-cbc", aesKey, ivBuffer);
  let decryptedData = decipher.update(encryptedDataBuffer);
  decryptedData = Buffer.concat([decryptedData, decipher.final()]);
  const decryptedJson = decryptedData.toString("utf8");

  // Chuyển đổi chuỗi JSON thành đối tượng và kiểm tra kiểu
  const data = JSON.parse(decryptedJson);

  if (typeof data !== "object") {
    throw new Error("Dữ liệu giải mã không phải là đối tượng hoặc mảng.");
  }

  return data;
}
