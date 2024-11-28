import { useState, useCallback, useEffect } from "react";
import { ComponentType } from "@/types/layout";
import { usePageStore } from "@/stores/usePageStore";

const MAX_HISTORY = 20;

export default function useUndoRedo(
  initialComponents: ComponentType[],
  setComponents: (components: ComponentType[]) => void,
) {
  const [past, setPast] = useState<ComponentType[][]>([]);
  const [present, setPresent] = useState<ComponentType[]>(initialComponents);
  const [future, setFuture] = useState<ComponentType[][]>([]);

  useEffect(() => {
    setPresent(initialComponents);
    setFuture([]);
    setPast([]);
  }, [initialComponents]);

  const setEdited = usePageStore((state) => state.setEdited);

  const updateComponents = useCallback(
    (newComponents: ComponentType[]) => {
      setPast((currentPast) => {
        const updatedPast = [...currentPast, present];
        return updatedPast.length > MAX_HISTORY
          ? updatedPast.slice(-MAX_HISTORY)
          : updatedPast;
      });
      setPresent(newComponents);
      setFuture([]);
      setComponents(newComponents);
      setEdited(true);
    },
    [present, setComponents, setEdited],
  );

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, -1);

    setPast(newPast);
    setFuture((currentFuture) => [present, ...currentFuture]);
    setPresent(previous);
    setComponents(previous);
    setEdited(true);
  }, [past, present, setComponents, setEdited]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;

    const next = future[0];
    const newFuture = future.slice(1);

    setPast((currentPast) => {
      const updatedPast = [...currentPast, present];
      return updatedPast.length > MAX_HISTORY
        ? updatedPast.slice(-MAX_HISTORY)
        : updatedPast;
    });
    setPresent(next);
    setFuture(newFuture);
    setComponents(next);
    setEdited(true);
  }, [future, present, setComponents, setEdited]);

  return {
    actionHistory: past,
    redoHistory: future,
    updateComponents,
    handleUndo,
    handleRedo,
  };
}
