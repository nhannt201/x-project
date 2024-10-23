// src/hooks/usePopoverPosition.ts

import { useState, useLayoutEffect } from "react";

interface PopoverPosition {
  top: number;
  left: number;
}

interface ComponentRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface UsePopoverPositionReturn {
  popoverPosition: PopoverPosition;
  calculatePopoverPosition: (
    componentRect: ComponentRect,
    popoverRef: React.RefObject<HTMLDivElement>
  ) => void;
}

interface UsePopoverPositionProps {
  editorWidth: number;
  editorHeight: number;
}

export default function usePopoverPosition({
  editorWidth,
  editorHeight,
}: UsePopoverPositionProps): UsePopoverPositionReturn {
  const [popoverPosition, setPopoverPosition] = useState<PopoverPosition>({
    top: 0,
    left: 0,
  });

  const [currentComponentRect, setCurrentComponentRect] =
    useState<ComponentRect | null>(null);
  const [currentPopoverRef, setCurrentPopoverRef] =
    useState<React.RefObject<HTMLDivElement> | null>(null);

  const calculatePopoverPosition = (
    componentRect: ComponentRect,
    popoverRef: React.RefObject<HTMLDivElement>
  ) => {
    setCurrentComponentRect(componentRect);
    setCurrentPopoverRef(popoverRef);
  };

  useLayoutEffect(() => {
    if (
      currentComponentRect &&
      currentPopoverRef &&
      currentPopoverRef.current
    ) {
      const popover = currentPopoverRef.current;

      const margin = 8; // Khoảng cách giữa component và popover

      // Đo kích thước thực tế của popover
      const popoverRect = popover.getBoundingClientRect();
      const popoverWidth = popoverRect.width;
      const popoverHeight = popoverRect.height;

      // Vị trí của component trong editor
      const {
        top: compTop,
        left: compLeft,
        width: compWidth,
      } = currentComponentRect;

      // Tính vị trí popover cố định bên phải và phía dưới component
      let left = compLeft + compWidth + margin;
      let top = compTop + margin;

      // Kiểm tra xem có đủ không gian bên phải không
      if (left + popoverWidth > editorWidth) {
        // Nếu không, đặt popover bên trái component
        left = compLeft - popoverWidth - margin;
      }

      // Kiểm tra xem có đủ không gian bên dưới không
      if (top + popoverHeight > editorHeight) {
        // Nếu không, đặt popover bên trên component
        top = compTop - popoverHeight - margin;
      }

      // Đảm bảo popover không vượt ra ngoài editor
      left = Math.max(
        margin,
        Math.min(left, editorWidth - popoverWidth - margin)
      );
      top = Math.max(
        margin,
        Math.min(top, editorHeight - popoverHeight - margin)
      );

      setPopoverPosition({ top, left });
    }
  }, [currentComponentRect, currentPopoverRef, editorWidth, editorHeight]);

  return {
    popoverPosition,
    calculatePopoverPosition,
  };
}
