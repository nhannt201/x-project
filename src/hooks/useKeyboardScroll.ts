// hooks/useKeyboardScroll.ts
import { useEffect } from "react";

interface UseKeyboardScrollProps {
  gridRef: React.RefObject<HTMLDivElement>;
  scrollAmount?: number;
}

const useKeyboardScroll = ({
  gridRef,
  scrollAmount = 50,
}: UseKeyboardScrollProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.shiftKey && gridRef.current) {
        const gridElement = gridRef.current;

        let newScrollTop = gridElement.scrollTop;
        let newScrollLeft = gridElement.scrollLeft;

        switch (event.key) {
          case "ArrowUp":
            if (gridElement.scrollTop > 0) {
              newScrollTop = Math.max(gridElement.scrollTop - scrollAmount, 0);
              gridElement.scrollTo({
                top: newScrollTop,
                behavior: "smooth",
              });
              event.preventDefault();
            }
            break;
          case "ArrowDown":
            if (
              gridElement.scrollTop <
              gridElement.scrollHeight - gridElement.clientHeight
            ) {
              newScrollTop = Math.min(
                gridElement.scrollTop + scrollAmount,
                gridElement.scrollHeight - gridElement.clientHeight,
              );
              gridElement.scrollTo({
                top: newScrollTop,
                behavior: "smooth",
              });
              event.preventDefault();
            }
            break;
          case "ArrowLeft":
            if (gridElement.scrollLeft > 0) {
              newScrollLeft = Math.max(
                gridElement.scrollLeft - scrollAmount,
                0,
              );
              gridElement.scrollTo({
                left: newScrollLeft,
                behavior: "smooth",
              });
              event.preventDefault();
            }
            break;
          case "ArrowRight":
            if (
              gridElement.scrollLeft <
              gridElement.scrollWidth - gridElement.clientWidth
            ) {
              newScrollLeft = Math.min(
                gridElement.scrollLeft + scrollAmount,
                gridElement.scrollWidth - gridElement.clientWidth,
              );
              gridElement.scrollTo({
                left: newScrollLeft,
                behavior: "smooth",
              });
              event.preventDefault();
            }
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gridRef, scrollAmount]);
};

export default useKeyboardScroll;
