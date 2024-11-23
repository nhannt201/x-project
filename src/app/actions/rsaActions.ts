"use server";
import { readFileSync } from "fs";
import path from "path";

export async function getPublicKey(): Promise<string> {
  const publicKeyPath = path.join(process.cwd(), "src/keys/public.pem");
  return readFileSync(publicKeyPath, "utf8");
}
