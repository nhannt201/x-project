import { Page, PageOption } from "@/types/page";

export const MAIN_DOMAIN = "uyu.vn";

export const MAX_SUBDOMAIN_LENGTH = 63; // Theo tiêu chuẩn DNS, subdomain tối đa 63 ký tự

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
  return regex.test(slug) && slug.length <= MAX_SUBDOMAIN_LENGTH;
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
    keywords: page.config.keywords,
    path: page.config.path,
  }));
}
