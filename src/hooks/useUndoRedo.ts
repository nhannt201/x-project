import { useState, useCallback, useEffect } from "react";
import { produce } from "immer";
import debounce from "lodash/debounce";
import { ComponentType } from "@/types/layout";
import { usePageStore } from "@/stores/usePageStore";

const MAX_HISTORY = 50;

export default function useUndoRedo(
  initialComponents: ComponentType[],
  setComponents: (components: ComponentType[]) => void,
) {
  const [history, setHistory] = useState({
    past: [] as ComponentType[][],
    present: initialComponents,
    future: [] as ComponentType[][],
  });

  const setEdited = usePageStore((state) => state.setEdited);

  useEffect(() => {
    setHistory((current) =>
      produce(current, (draft) => {
        draft.present = initialComponents;
      }),
    );
  }, [initialComponents]);

  const updateComponents = useCallback(
    debounce((newComponents: ComponentType[]) => {
      setHistory((current) =>
        produce(current, (draft) => {
          draft.past.push(current.present);
          if (draft.past.length > MAX_HISTORY) {
            draft.past.shift();
          }
          draft.present = newComponents;
          draft.future = [];
        }),
      );
      setComponents(newComponents);
      setEdited(true);
    }, 50), // Debounce delay in milliseconds
    [setComponents, setEdited],
  );

  const handleUndo = useCallback(() => {
    setHistory((current) =>
      produce(current, (draft) => {
        if (draft.past.length === 0) return;
        const previous = draft.past.pop();
        if (previous) {
          draft.future.unshift(draft.present);
          draft.present = previous;
        }
      }),
    );
    setComponents(history.present);
    setEdited(true);
  }, [history.present, setComponents, setEdited]);

  const handleRedo = useCallback(() => {
    setHistory((current) =>
      produce(current, (draft) => {
        if (draft.future.length === 0) return;
        const next = draft.future.shift();
        if (next) {
          draft.past.push(draft.present);
          if (draft.past.length > MAX_HISTORY) {
            draft.past.shift();
          }
          draft.present = next;
        }
      }),
    );
    setComponents(history.present);
    setEdited(true);
  }, [history.present, setComponents, setEdited]);

  return {
    actionHistory: history.past,
    redoHistory: history.future,
    updateComponents,
    handleUndo,
    handleRedo,
  };
}
