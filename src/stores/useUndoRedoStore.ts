import { create } from "zustand";
import { ComponentType } from "@/types/layout";

const MAX_HISTORY = 20;

interface UndoRedoState {
  past: ComponentType[][];
  present: ComponentType[];
  future: ComponentType[][];
  setPresent: (components: ComponentType[]) => void;
  undo: () => void;
  redo: () => void;
  resetHistory: (initialComponents: ComponentType[]) => void;
}

export const useUndoRedoStore = create<UndoRedoState>((set, get) => ({
  past: [],
  present: [],
  future: [],
  setPresent: (newComponents: ComponentType[]) => {
    const { past, present, future } = get();
    // Chỉ cập nhật trạng thái nếu `newComponents` khác `present`
    if (JSON.stringify(newComponents) !== JSON.stringify(present)) {
      set({
        past: [...past, present].slice(-MAX_HISTORY),
        present: newComponents,
        future: [],
      });
    }
  },
  undo: () => {
    const { past, present, future } = get();
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      present: previous,
      future: [present, ...future],
    });
  },
  redo: () => {
    const { past, present, future } = get();
    if (future.length === 0) return;

    const next = future[0];
    set({
      past: [...past, present].slice(-MAX_HISTORY),
      present: next,
      future: future.slice(1),
    });
  },
  resetHistory: (initialComponents: ComponentType[]) => {
    set({
      past: [],
      present: initialComponents,
      future: [],
    });
  },
}));
