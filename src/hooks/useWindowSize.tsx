// hooks/useWindowSize.ts
import { useState, useEffect } from "react";
import { debounce } from "lodash";

const useWindowSize = () => {
  const isClient = typeof window === "object";

  const getSize = () => ({
    width: isClient ? window.innerWidth : 0,
    height: isClient ? window.innerHeight : 0,
    devicePixelRatio: isClient ? window.devicePixelRatio : 1,
  });

  const [windowSize, setWindowSize] = useState(getSize);

  useEffect(() => {
    if (!isClient) {
      return;
    }

    // Debounce để tối ưu hiệu suất khi resize liên tục
    const handleResize = debounce(() => {
      setWindowSize(getSize());
    }, 100); // Điều chỉnh thời gian debounce nếu cần

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isClient]);

  return windowSize;
};

export default useWindowSize;
