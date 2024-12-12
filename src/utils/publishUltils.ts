import "server-only";
import { LayoutResponsive } from "@/types/layout";

export function extractHashNames(obj: LayoutResponsive): string[] {
  const hashNames: string[] = [];

  function traverse(item: unknown) {
    if (Array.isArray(item)) {
      item.forEach(traverse);
    } else if (typeof item === "object" && item !== null) {
      const obj = item as Record<string, unknown>;

      // Kiểm tra nếu đối tượng có thuộc tính 'hashName' và nó là chuỗi không rỗng
      if (
        "hashName" in obj &&
        typeof obj.hashName === "string" &&
        obj.hashName.trim().length > 0
      ) {
        hashNames.push(obj.hashName);
      }

      // Duyệt qua tất cả các thuộc tính của đối tượng
      Object.values(obj).forEach((value) => {
        if (typeof value === "object" && value !== null) {
          traverse(value);
        }
      });
    }
  }

  traverse(obj);
  return hashNames;
}
