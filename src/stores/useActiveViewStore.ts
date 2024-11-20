import { create } from "zustand";
import { ViewType } from "@/types/editor";

type ActiveViewStoreType = {
  activeView: ViewType;
  setActiveView: (activeView: ViewType) => void;
};

export const useActiveViewStore = create<ActiveViewStoreType>((set) => ({
  activeView: "desktop",
  setActiveView: (activeView: ViewType) => {
    set({ activeView });
  },
}));
