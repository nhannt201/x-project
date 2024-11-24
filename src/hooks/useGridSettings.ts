import { useState, useCallback } from "react";
import { sendGTMEvent } from "@next/third-parties/google";

const useGridSettings = () => {
  const [zoom, setZoom] = useState<number>(1);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.1, 1));
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_zoom_in`,
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.1, 0.1));
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_zoom_out`,
    });
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_reset_zoom`,
    });
  }, []);

  return {
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
  };
};

export default useGridSettings;
