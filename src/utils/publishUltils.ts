import "server-only";
import { ComponentType, LayoutResponsive } from "@/types/layout";

type HashDataType = {
  hashName?: string;
};

function isImageComponent(item: ComponentType) {
  return (
    (item.type === "image" && item.data) ||
    (item.type === "video" && item.data) ||
    (item.type === "audio" && item.data)
  );
}

export function extractHashNames(obj: LayoutResponsive): string[] {
  const hashNames: string[] = [];

  function traverse(item: unknown) {
    if (Array.isArray(item)) {
      item.forEach(traverse);
    } else if (typeof item === "object" && item !== null) {
      const comp = item as ComponentType;
      if (isImageComponent(comp)) {
        const hashName = (comp.data as HashDataType).hashName;
        if (hashName && hashName.length > 0) hashNames.push(hashName);
      }

      // Duyệt qua tất cả các thuộc tính của đối tượng một cách an toàn hơn
      Object.values(item).forEach((value) => {
        if (typeof value === "object" && value !== null) {
          traverse(value as ComponentType | ComponentType[]);
        }
      });
    }
  }

  traverse(obj);
  return hashNames;
}
