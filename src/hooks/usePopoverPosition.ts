// src/hooks/usePopoverPosition.ts

import { useState } from "react";

export default function usePopoverPosition() {
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
  }>({
    top: 0,
    left: 0,
  });

  const calculatePopoverPosition = (elementId: string) => {
    const componentElement = document.getElementById(elementId);
    if (componentElement) {
      const rect = componentElement.getBoundingClientRect();
      const popoverWidth = 200; // Adjust as needed
      const popoverHeight = 150; // Adjust as needed
      const margin = 8; // Space between component and popover

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Define potential positions: bottom-right, bottom-left, top-right, top-left
      const positions = [
        { top: rect.bottom + margin, left: rect.right + margin }, // Bottom-right
        { top: rect.bottom + margin, left: rect.left - popoverWidth - margin }, // Bottom-left
        { top: rect.top - popoverHeight - margin, left: rect.right + margin }, // Top-right
        {
          top: rect.top - popoverHeight - margin,
          left: rect.left - popoverWidth - margin,
        }, // Top-left
      ];

      // Find the first position that keeps the popover within the viewport
      const suitablePosition = positions.find((pos) => {
        return (
          pos.left >= 0 &&
          pos.top >= 0 &&
          pos.left + popoverWidth <= viewportWidth &&
          pos.top + popoverHeight <= viewportHeight
        );
      });

      if (suitablePosition) {
        setPopoverPosition(suitablePosition);
      } else {
        // Default to bottom-right with adjustments to keep within viewport
        let top = rect.bottom + margin;
        let left = rect.right + margin;

        // Adjust horizontally
        if (left + popoverWidth > viewportWidth) {
          left = viewportWidth - popoverWidth - margin;
        }
        if (left < margin) {
          left = margin;
        }

        // Adjust vertically
        if (top + popoverHeight > viewportHeight) {
          top = rect.top - popoverHeight - margin;
        }
        if (top < margin) {
          top = margin;
        }

        setPopoverPosition({ top, left });
      }
    }
  };

  return {
    popoverPosition,
    calculatePopoverPosition,
  };
}
