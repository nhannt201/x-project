import { create } from "zustand";
import { MarginsPage } from "@/types/settings";

type PageStoreType = {
  edited: boolean;
  setEdited: (val: boolean) => void;
  margins: MarginsPage;
  setMargins: (margins: MarginsPage) => void;
};

export const usePageStore = create<PageStoreType>((set) => ({
  edited: false,
  setEdited: (edited: boolean = false) => {
    set({ edited });
  },
  margins: { top: 50, right: 50, bottom: 50, left: 50 },
  setMargins: (margins: MarginsPage) => {
    if (!margins) return;

    const currentMargins = usePageStore.getState().margins;
    set({ ...currentMargins, margins });
  },
}));
