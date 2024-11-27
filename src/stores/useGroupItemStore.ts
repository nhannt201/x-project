import { create } from "zustand";
import { DEFAULT_LG_WIDTH } from "@/utils/constant";

type GroupStoreType = {
  layoutWidth: number;
  setLayoutWidth: (value: number) => void;
};

export const useGroupItemStore = create<GroupStoreType>((set) => ({
  layoutWidth: DEFAULT_LG_WIDTH,
  setLayoutWidth: (layoutWidth: number) => {
    set({ layoutWidth });
  },
}));
