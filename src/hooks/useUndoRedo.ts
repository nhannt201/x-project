import { useReducer } from "react";
import { ComponentType } from "@/types/layout";
import { usePageStore } from "@/stores/usePageStore";

interface UndoRedoState {
  past: ComponentType[][];
  present: ComponentType[];
  future: ComponentType[][];
}
const MAX_HISTORY = 20;

type Action =
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "SET"; newComponents: ComponentType[] };

const undoRedoReducer = (
  state: UndoRedoState,
  action: Action,
): UndoRedoState => {
  switch (action.type) {
    case "UNDO":
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [state.present, ...state.future],
      };
    case "REDO":
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      return {
        past: [...state.past, state.present],
        present: next,
        future: newFuture,
      };
    case "SET":
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: action.newComponents,
        future: [],
      };
    default:
      return state;
  }
};

export default function useUndoRedo(
  initialComponents: ComponentType[],
  setComponents: (components: ComponentType[]) => void,
) {
  const [state, dispatch] = useReducer(undoRedoReducer, {
    past: [],
    present: initialComponents,
    future: [],
  });

  const setEdited = usePageStore((state) => state.setEdited);

  const updateComponents = (newComponents: ComponentType[]) => {
    dispatch({ type: "SET", newComponents });
    setComponents(newComponents);
    setEdited(true);
  };

  const handleUndo = () => {
    dispatch({ type: "UNDO" });
    setComponents(state.present);
    setEdited(true);
  };

  const handleRedo = () => {
    dispatch({ type: "REDO" });
    setComponents(state.present);
    setEdited(true);
  };

  return {
    actionHistory: state.past,
    redoHistory: state.future,
    updateComponents,
    handleUndo,
    handleRedo,
  };
}
