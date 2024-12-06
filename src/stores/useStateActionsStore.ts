import { create } from "zustand";

type StateActionsStoreType = {
  isRenewReuseAPI: boolean;
  setRenewReuseAPI: (v: boolean) => void;
};

export const useStateActionsStore = create<StateActionsStoreType>((set) => ({
  isRenewReuseAPI: false,
  setRenewReuseAPI: (isRenewReuseAPI: boolean) => {
    set({ isRenewReuseAPI });
  },
}));
