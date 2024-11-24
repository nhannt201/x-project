import { create } from "zustand";

type PublicStoreType = {
  value: string;
  setValue: (value: string) => void;
};

export const usePublishStore = create<PublicStoreType>((set) => ({
  value: "",
  setValue: (value: string) => {
    set({ value });
  },
}));
