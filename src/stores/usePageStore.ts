import { create } from "zustand";

type PageStoreType = {
  edited: boolean;
  setEdited: (val: boolean) => void;
};

export const usePageStore = create<PageStoreType>((set) => ({
  edited: false,
  setEdited: (edited: boolean = false) => {
    set({ edited });
  },
}));
