import { Page } from "@/types/page";
import _isEmpty from "lodash/isEmpty";
import _flatten from "lodash/flatten";
import { ComponentType, ImageType, LayoutResponsive } from "@/types/layout";

export function getAllPublicMediaOnWeb(pages: Page[]) {
  if (_isEmpty(pages)) return [];

  const publishedMedia = pages
    .filter((p) => !_isEmpty(p.published_media))
    .map((p) => p.published_media);

  return _flatten(publishedMedia).filter(
    (p) => typeof p === "object" && p !== null,
  );
}

function isImageComponent(item: ComponentType) {
  return item.type === "image" && item.data;
}

export function extractHashNames(obj: LayoutResponsive): string[] {
  const hashNames: string[] = [];

  function traverse(item: unknown) {
    if (Array.isArray(item)) {
      item.forEach(traverse);
    } else if (typeof item === "object" && item !== null) {
      const comp = item as ComponentType;
      if (isImageComponent(comp)) {
        const hashName = (comp.data as ImageType).hashName;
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
