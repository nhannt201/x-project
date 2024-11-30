import { create } from "zustand";

type ZoomStoreType = {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setZoom: (zoom: number) => void;
};

const MAX_ZOOM_SCALE = 3;
const DEFAULT_ZOOM_SCALE = 1;
const MIN_ZOOM_SCALE = 0.1;

export const useZoomStore = create<ZoomStoreType>((set) => ({
  zoom: DEFAULT_ZOOM_SCALE,
  zoomIn: () => {
    const currentZoom = useZoomStore.getState().zoom;
    set({ zoom: Math.min(currentZoom + 0.2, MAX_ZOOM_SCALE) });
  },
  zoomOut: () => {
    const currentZoom = useZoomStore.getState().zoom;
    set({ zoom: Math.max(currentZoom - 0.2, MIN_ZOOM_SCALE) });
  },
  resetZoom: () => {
    set({ zoom: DEFAULT_ZOOM_SCALE });
  },
  setZoom: (zoom: number) => {
    set({ zoom });
  },
}));
