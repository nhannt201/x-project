// @/utils/projectUltils.ts

/**
 * Domain gốc của bạn.
 */
export const MAIN_DOMAIN = "olazone.com";

/**
 * Giới hạn ký tự tối đa cho subdomain.
 */
export const MAX_SUBDOMAIN_LENGTH = 63; // Theo tiêu chuẩn DNS, subdomain tối đa 63 ký tự

/**
 * Chuyển đổi chuỗi thành slug hợp lệ.
 * - Chuyển thành chữ thường
 * - Thay thế các ký tự không hợp lệ bằng dấu gạch ngang
 * - Thay thế nhiều dấu gạch ngang liên tiếp bằng một dấu
 */
export function toSlug(str: string): string {
  // Convert to lowercase
  str = str.toLowerCase();

  // Remove diacritics
  str = str
    .normalize("NFD") // Convert to Unicode Normalization Form D (decomposed)
    .replace(/[\u0300-\u036f]/g, ""); // Remove diacritic marks

  // Replace đĐ with d
  str = str.replace(/[đĐ]/g, "d");

  // Remove special characters except hyphens and spaces
  str = str.replace(/([^0-9a-z-\s])/g, "");

  // Replace whitespace with hyphens
  str = str.replace(/(\s+)/g, "-");

  // Replace multiple hyphens with a single hyphen
  str = str.replace(/-+/g, "-");

  // Trim hyphens from the start and end
  str = str.replace(/^-+|-+$/g, "");

  return str;
}
/**
 * Kiểm tra tính hợp lệ của subdomain.
 * - Chỉ chứa chữ thường, số và dấu gạch ngang
 * - Không bắt đầu hoặc kết thúc bằng dấu gạch ngang
 * - Không vượt quá độ dài tối đa
 */
export const isValidSubdomain = (slug: string): boolean => {
  const regex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  return regex.test(slug) && slug.length <= MAX_SUBDOMAIN_LENGTH;
};
