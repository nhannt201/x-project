import { create } from "zustand";

type StateActionsStoreType = {
  isRenewReuseAPI: boolean;
  setRenewReuseAPI: (v: boolean) => void;
  isRenewPageListAPI: boolean;
  setRenewPageListAPI: (v: boolean) => void;
};

export const useStateActionsStore = create<StateActionsStoreType>((set) => ({
  isRenewReuseAPI: false,
  setRenewReuseAPI: (isRenewReuseAPI: boolean) => {
    set({ isRenewReuseAPI });
  },
  isRenewPageListAPI: false,
  setRenewPageListAPI: (v: boolean) => {
    set({ isRenewPageListAPI: v });
  },
}));
