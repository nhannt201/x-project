import { ComponentType, LayoutResponsive } from "@/types/layout";
import { create } from "zustand";

interface ComponentsState {
  lgComponents: ComponentType[];
  smComponents: ComponentType[];
  xsComponents: ComponentType[];
  setLgComponents: (components: ComponentType[]) => void;
  setSmComponents: (components: ComponentType[]) => void;
  setXsComponents: (components: ComponentType[]) => void;
  initializeComponents: (data: LayoutResponsive) => void;
}

const useComponentsStore = create<ComponentsState>((set) => ({
  lgComponents: [],
  smComponents: [],
  xsComponents: [],
  setLgComponents: (components) => set({ lgComponents: components }),
  setSmComponents: (components) => set({ smComponents: components }),
  setXsComponents: (components) => set({ xsComponents: components }),
  initializeComponents: (data) =>
    set({
      lgComponents: Array.isArray(data.lg) ? data.lg : [],
      smComponents:
        Array.isArray(data.sm) && data.sm.length > 0 ? data.sm : data.lg || [],
      xsComponents:
        Array.isArray(data.xs) && data.xs.length > 0 ? data.xs : data.lg || [],
    }),
}));

export default useComponentsStore;
