import { create } from "zustand";

interface CompState {
  [key: string]: boolean;
}

type CompStateStoreType = {
  compState: CompState;
  setCompState: (message: CompState) => void;
};

export const useCompStateStore = create<CompStateStoreType>((set) => ({
  compState: {},
  setCompState: (newState: CompState) => {
    const currentState = useCompStateStore.getState().compState;
    set({ compState: { ...currentState, ...newState } });
  },
}));
