import { Page } from "@/types/page";
import {  Settings } from "@/types/settings";
import { useState, useCallback } from "react";

const useGridSettings = (page: Page) => {
  const { title, description, path } = page;
  const {  layoutSettings } = page.config;
  const settings = {
    ...layoutSettings,
    title,
    description,
    path,
  } as Settings;
  const [zoom, setZoom] = useState<number>(1);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.1, 1));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.1, 0.1));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  return {
    settings,
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
  };
};

export default useGridSettings;
