import { ComponentType } from "@/types/layout";
import { Layout } from "react-grid-layout";

export const isLayoutEqual = (
  newLayout: Layout[],
  components: ComponentType[]
): boolean => {
  if (newLayout.length !== components.length) return false;

  return newLayout.every((layoutItem) => {
    const comp = components.find((c) => c.id.toString() === layoutItem.i);
    if (!comp) return false;
    return (
      comp.x === layoutItem.x &&
      comp.y === layoutItem.y &&
      comp.w === layoutItem.w / 10 && // Chia lại để khôi phục kích thước ban đầu
      comp.h === layoutItem.h / 10 // Chia lại để khôi phục kích thước ban đầu
    );
  });
};

export const isValidCustomPath = (input: string) => {
  if (input === "") return true; // Cho phép giá trị trống
  const regex = /^[A-Za-z0-9-_]+$/;
  return regex.test(input);
};
