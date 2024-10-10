// src/hooks/useUndoRedo.ts

import { useState } from "react";
import { ComponentType } from "@/types/layout";

const MAX_HISTORY = 20;

export default function useUndoRedo(
  components: ComponentType[],
  setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>
) {
  const [actionHistory, setActionHistory] = useState<ComponentType[][]>([]);
  const [redoHistory, setRedoHistory] = useState<ComponentType[][]>([]);

  const updateComponents = (newComponents: ComponentType[]) => {
    setActionHistory((prevHistory) => {
      const newHistory = [...prevHistory, components];
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      }
      return newHistory;
    });
    setRedoHistory([]); // Clear redo history when a new action is made
    setComponents(newComponents);
  };

  const handleUndo = () => {
    if (actionHistory.length > 0) {
      const previousState = actionHistory[actionHistory.length - 1];
      setActionHistory(actionHistory.slice(0, -1));
      setRedoHistory((prevRedo) => [components, ...prevRedo]);
      setComponents(previousState);
    }
  };

  const handleRedo = () => {
    if (redoHistory.length > 0) {
      const nextState = redoHistory[0];
      setRedoHistory(redoHistory.slice(1));
      setActionHistory((prevHistory) => [...prevHistory, components]);
      setComponents(nextState);
    }
  };

  return {
    actionHistory,
    redoHistory,
    updateComponents,
    handleUndo,
    handleRedo,
  };
}
