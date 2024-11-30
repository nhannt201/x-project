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
      if (event.shiftKey && !event.ctrlKey && gridRef.current) {
        // Kiểm tra nếu chỉ nhấn Shift mà không nhấn Ctrl
        const gridElement = gridRef.current;

        let newScrollTop = gridElement.scrollTop;
        let newScrollLeft = gridElement.scrollLeft;

        // Tăng tốc độ cuộn nếu giữ Shift
        const adjustedScrollAmount = scrollAmount * 2;

        switch (event.key) {
          case "ArrowUp":
            if (gridElement.scrollTop > 0) {
              newScrollTop = Math.max(
                gridElement.scrollTop - adjustedScrollAmount,
                0,
              );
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
                gridElement.scrollTop + adjustedScrollAmount,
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
                gridElement.scrollLeft - adjustedScrollAmount,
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
                gridElement.scrollLeft + adjustedScrollAmount,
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
