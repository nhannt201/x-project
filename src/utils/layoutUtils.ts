import { ComponentType } from "@/types/layout";
import { Layout } from "react-grid-layout";

export const isLayoutEqual = (
  newLayout: Layout[],
  components: ComponentType[],
): boolean => {
  if (newLayout.length !== components.length) return false;

  return newLayout.every((layoutItem) => {
    const compType = components.find((c) => c.id === layoutItem.i);
    if (!compType) return false;

    const { layout } = compType;
    return (
      layout.x === layoutItem.x &&
      layout.y === layoutItem.y &&
      layout.w === layoutItem.w / 10 && // Chia lại để khôi phục kích thước ban đầu
      layout.h === layoutItem.h / 10 // Chia lại để khôi phục kích thước ban đầu
    );
  });
};

export const isValidCustomPath = (input: string): boolean => {
  // Biểu thức chính quy cho phép chữ cái, số, gạch ngang, gạch dưới, gạch chéo và dấu chấm
  const regex = /^[A-Za-z0-9-_.\/]+$/;

  // Kiểm tra xem input có khớp với biểu thức chính quy hay không
  if (!regex.test(input)) {
    return false;
  }

  // Ngăn chặn các chuỗi đường dẫn có thể dẫn đến directory traversal
  // Ví dụ: "/about/../admin" sẽ bị từ chối
  const pathSegments = input.split("/");
  for (const segment of pathSegments) {
    if (segment === "..") {
      return false;
    }
  }

  // Đảm bảo đường dẫn không bắt đầu hoặc kết thúc bằng dấu gạch chéo
  if (input.startsWith("/") || input.endsWith("/")) {
    return false;
  }

  return true;
};
