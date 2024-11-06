// hooks/useWindowSize.ts
import { useState, useEffect, useCallback } from "react";
import { debounce } from "lodash";

const useWindowSize = () => {
  const isClient = typeof window === "object";

  const getSize = useCallback(
    () => ({
      width: isClient ? window.innerWidth : 0,
      height: isClient ? window.innerHeight : 0,
      devicePixelRatio: isClient ? window.devicePixelRatio : 1,
    }),
    [isClient],
  );

  const [windowSize, setWindowSize] = useState(getSize);

  useEffect(() => {
    if (!isClient) {
      return;
    }

    const handleResize = debounce(() => {
      setWindowSize(getSize());
    }, 100);

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      handleResize.cancel();
    };
  }, [isClient, getSize]);

  return windowSize;
};

export default useWindowSize;
