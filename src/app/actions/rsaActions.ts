"use server";
import { readFileSync } from "fs";
import path from "path";
import { getKey, setKey } from "@/lib/redis";
import { StrapiResponse } from "@/types/strapi";
import { ReuseComponent } from "@/types/layout";

export async function getPublicKey(): Promise<string> {
  const key = `publicKey`;

  const cachedData = await getKey(key);
  if (cachedData) {
    return JSON.parse(cachedData);
  }

  const publicKeyPath = path.join(process.cwd(), "src/keys/public.pem");
  const data = readFileSync(publicKeyPath, "utf8");
  await setKey(key, data, 3600 * 24);
  return data;
}
