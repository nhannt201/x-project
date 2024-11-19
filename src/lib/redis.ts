import "server-only";
import Redis from "ioredis";
import { DEFAULT_EXPIRES_IN } from "@/utils/constant";
export const cacheKey = "next";
const redis = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
});

export const delAll = async (inputPattern: string) => {
  const customPattern = `${cacheKey}:${inputPattern}`;
  const keys = await redis.keys(customPattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
};

export const delKey = async (key: string) => {
  const customKey = `${cacheKey}:${key}`;
  return redis.del(customKey);
};

export const getKey = async (key: string) => {
  const customKey = `${cacheKey}:${key}`;
  return redis.get(customKey);
};

export const setKey = async (
  key: string,
  data: string | object,
  ex: number = DEFAULT_EXPIRES_IN,
) => {
  const customKey = `${cacheKey}:${key}`;
  return redis.set(customKey, JSON.stringify(data), "EX", ex);
};

export default redis;
