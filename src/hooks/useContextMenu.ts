// src/hooks/useContextMenu.ts

import { useState } from "react";
import { ContextMenuState } from "@/types/editor";

export default function useContextMenu() {
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);
  const [backgroundContextMenu, setBackgroundContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const handleContextMenu = (
    event: React.MouseEvent,
    componentId: string | null,
  ) => {
    event.preventDefault();

    const mouseX = event.clientX;
    const mouseY = event.clientY;

    if (componentId != null) {
      setContextMenu({
        mouseX,
        mouseY,
        componentId,
      });
    } else {
      setBackgroundContextMenu({
        mouseX,
        mouseY,
      });
    }
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
    setBackgroundContextMenu(null);
  };

  return {
    contextMenu,
    backgroundContextMenu,
    handleContextMenu,
    handleCloseContextMenu,
  };
}
