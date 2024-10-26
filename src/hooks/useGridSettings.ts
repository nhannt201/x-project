import { Page } from "@/types/page";
import { AlignmentOptions, Settings } from "@/types/settings";
import { useState, useCallback } from "react";

const useGridSettings = (page: Page) => {
  const { title, description, path } = page;
  const { pageSettings, layoutSettings } = page.config;
  const settings = {
    ...pageSettings,
    ...layoutSettings,
    title,
    description,
    path,
  } as Settings;
  const [zoom, setZoom] = useState<number>(1);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.1, 2));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.1, 0.1));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  const alignmentClassMap: Record<AlignmentOptions, string> = {
    "top-left": "items-start justify-start",
    "top-center": "top-0 justify-center",
    "top-right": "top-0 justify-end",
    center: "inset-0 flex items-center justify-center",
  };

  const pageSetting = {
    alignmentClass: alignmentClassMap[settings.pageAlignment],
  };

  return {
    settings,
    pageSetting,
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
  };
};

export default useGridSettings;
