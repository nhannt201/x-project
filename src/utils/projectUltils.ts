import { Page, PageOption } from "@/types/page";
import { NOT_ALLOWED_DOMAINS } from "@/utils/constant";

export const MAIN_DOMAIN = "uyu.vn";
export const MAX_SUBDOMAIN_LENGTH = 63;
export const MIN_SUBDOMAIN_LENGTH = 5;

export function toSlug(str: string): string {
  str = str.toLowerCase();

  str = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  str = str.replace(/[đĐ]/g, "d");

  str = str.replace(/([^0-9a-z-\s])/g, "");

  str = str.replace(/(\s+)/g, "-");

  str = str.replace(/-+/g, ""); // thay - giua moi chu thanh khoang trang.

  str = str.replace(/^-+|-+$/g, "");

  return str;
}

export const isValidSubdomain = (slug: string): boolean => {
  const regex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  return (
    regex.test(slug) &&
    slug.length <= MAX_SUBDOMAIN_LENGTH &&
    slug.length >= MIN_SUBDOMAIN_LENGTH
  );
};

export const isValidDomain = (value: string): boolean => {
  // Kiểm tra độ dài
  if (value.length < 3 || value.length > 253) {
    return false;
  }
  // Kiểm tra định dạng
  const regex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
  const isValidFormat = regex.test(value);
  const isAllowed = !NOT_ALLOWED_DOMAINS.some((disallowed) =>
    value.endsWith(disallowed),
  );
  return isValidFormat && isAllowed;
};

export const generateRandomString = (length: number = 4): string => {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
};

export function convertPageOptions(pages: Page[]): PageOption[] {
  return pages.map((page) => ({
    id: page.documentId,
    title: page.config.title,
    description: page.config.description ?? "",
    keywords: page.config.keywords ?? "",
    path: page.config.path,
    thumbnailUrl: page.thumbnail?.url,
    avatarUrl: page.avatar?.url,
    updatedAt: page.updatedAt,
    createdAt: page.createdAt,
  }));
}
