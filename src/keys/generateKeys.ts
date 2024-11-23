import "server-only";
import { generateKeyPairSync } from "crypto";
import { writeFileSync } from "fs";

const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

// Lưu khóa công khai và bí mật vào file
writeFileSync("public.pem", publicKey.export({ type: "pkcs1", format: "pem" }));
writeFileSync(
  "private.pem",
  privateKey.export({ type: "pkcs1", format: "pem" }),
);

console.log("Đã tạo cặp khóa RSA.");
