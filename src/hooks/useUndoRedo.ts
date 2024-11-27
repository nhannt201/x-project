import { useUndoRedoStore } from "@/stores/useUndoRedoStore";
import { useEffect, useRef } from "react";
import { ComponentType } from "@/types/layout";

export default function useUndoRedo(
  initialComponents: ComponentType[],
  setComponents: (components: ComponentType[]) => void,
) {
  const { past, present, future, setPresent, undo, redo, resetHistory } =
    useUndoRedoStore();

  const isFirstRender = useRef(true);

  // Đồng bộ trạng thái ban đầu
  useEffect(() => {
    if (isFirstRender.current) {
      resetHistory(initialComponents);
      isFirstRender.current = false;
    }
  }, [initialComponents, resetHistory]);

  // Đồng bộ `present` với giao diện
  useEffect(() => {
    setComponents(present);
  }, [present, setComponents]);

  return {
    actionHistory: past, // Trả về lịch sử hành động
    redoHistory: future, // Trả về lịch sử redo
    updateComponents: setPresent,
    handleUndo: undo,
    handleRedo: redo,
  };
}
