import { Page } from "@/types/page";
import findIndex from "lodash/findIndex";
import get from "lodash/get";
import remove from "lodash/remove";
import https from "https";

export const deleteAndGetNextItem = (items: Page[], idToDelete: string) => {
  // Tìm chỉ số của phần tử cần xóa
  const index = findIndex(items, { documentId: idToDelete });

  if (index === -1) {
    // Nếu không tìm thấy phần tử, trả về mảng gốc và null
    return { newItems: items, nextId: null };
  }

  // Tạo mảng mới sau khi xóa phần tử
  const newItems = [...items];
  remove(newItems, (item: Page) => item.documentId === idToDelete);

  // Lấy phần tử tiếp theo hoặc phần tử đầu tiên
  const nextItem = get(newItems, index, newItems[0]);
  const nextId = nextItem ? nextItem.documentId : null;

  return { newItems, nextId };
};

export const getMediaType = (mimeType: string) => {
  return mimeType.startsWith("image")
    ? "image"
    : mimeType.startsWith("video")
      ? "video"
      : "audio";
};

export const getMediaNameDefault = (type: string) => {
  const name: Record<string, string> = {
    video: "Đoạn phim",
    audio: "Âm thanh",
    image: "Hình ảnh",
  };
  return name[type] || "Không xác định";
};

export function checkUrl(url: string) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: "HEAD" }, (res) => {
      resolve(res.statusCode === 200); // Trả về true nếu mã trạng thái là 200
    });

    req.on("error", () => {
      resolve(false); // Trả về false nếu xảy ra lỗi
    });

    req.end();
  });
}

export function sortLatestData<T extends { updatedAt: string }>(
  array: T[],
): T[] {
  return array.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export const kbToMB = (kb: number): number => kb / 1000;

export async function checkUrlExist(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: "HEAD" });
    return response.status === 200;
  } catch {
    return false;
  }
}

export const scrollToSection = (sectionName: string) => {
  const targetElement = document.getElementById(sectionName);
  if (targetElement) {
    targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      history.pushState(null, "", `#${sectionName}`);
    }, 500);
  }
};
