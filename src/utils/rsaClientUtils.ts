import { createCipheriv, publicEncrypt, randomBytes } from "crypto";

export function encryptData(publicKey: string, data: object) {
  const key = atob(publicKey);

  const jsonData = JSON.stringify(data);
  const bufferData = Buffer.from(jsonData, "utf8");

  // Tạo khóa AES ngẫu nhiên và IV
  const aesKey = randomBytes(32); // 256-bit key
  const iv = randomBytes(16); // Initialization vector

  // Mã hóa dữ liệu bằng AES
  const cipher = createCipheriv("aes-256-cbc", aesKey, iv);
  let encryptedData = cipher.update(bufferData);
  encryptedData = Buffer.concat([encryptedData, cipher.final()]);

  // Mã hóa khóa AES bằng RSA
  const encryptedKey = publicEncrypt(key, aesKey);

  return btoa(
    JSON.stringify({
      encryptedKey: encryptedKey.toString("base64"),
      encryptedData: encryptedData.toString("base64"),
      iv: iv.toString("base64"),
    }),
  );
}
