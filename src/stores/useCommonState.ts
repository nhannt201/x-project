import { create } from "zustand";

type CommonStateType = {
  isShowPopup: boolean;
  setShowPopup: (val: boolean) => void;
};

export const useCommonState = create<CommonStateType>((set) => ({
  isShowPopup: false,
  setShowPopup: (isShowPopup: boolean) => {
    set({ isShowPopup });
  },
}));
