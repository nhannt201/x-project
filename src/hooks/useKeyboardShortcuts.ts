// useKeyboardShortcuts.ts
import { useEffect, useCallback } from "react";

interface UseKeyboardShortcutsProps {
  selectedComponent: string | null;
  openSettings: boolean;
  isOpenProjectSetting: boolean;
  isPreview: boolean;
  handleCopy: () => void;
  handlePaste: () => void;
  handleDelete: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleSelectAll: () => void;
  setSelectedComponent: (component: string | null) => void;
}

const useKeyboardShortcuts = ({
  selectedComponent,
  openSettings,
  isOpenProjectSetting,
  isPreview,
  handleCopy,
  handlePaste,
  handleDelete,
  handleUndo,
  handleRedo,
  handleSelectAll,
  setSelectedComponent,
}: UseKeyboardShortcutsProps) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (
        selectedComponent !== null ||
        openSettings ||
        isOpenProjectSetting ||
        isPreview
      )
        return;

      if (event.ctrlKey && event.key === "c") {
        event.preventDefault();
        handleCopy();
      } else if (event.ctrlKey && event.key === "v") {
        event.preventDefault();
        setSelectedComponent(null);
        handlePaste();
      } else if (event.key === "Delete") {
        event.preventDefault();
        handleDelete();
      } else if (event.ctrlKey && event.key === "z") {
        event.preventDefault();
        setSelectedComponent(null);
        handleUndo();
      }

      if (event.ctrlKey && event.key === "a") {
        event.preventDefault();
        handleSelectAll();
      } else if (
        (event.ctrlKey && event.key === "y") ||
        (event.ctrlKey && event.shiftKey && event.key === "Z")
      ) {
        event.preventDefault();
        setSelectedComponent(null);
        handleRedo();
      }
    },
    [
      selectedComponent,
      openSettings,
      isOpenProjectSetting,
      isPreview,
      handleCopy,
      handlePaste,
      handleDelete,
      handleUndo,
      handleRedo,
      handleSelectAll,
      setSelectedComponent,
    ],
  );

  useEffect(() => {
    if (isPreview) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown, isPreview]);
};

export default useKeyboardShortcuts;
