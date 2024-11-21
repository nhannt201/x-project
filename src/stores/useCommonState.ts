import { create } from "zustand";

type CommonStateType = {
  isShowPopup: boolean;
  setShowPopup: (val: boolean) => void;
  expandedGroups: { [key: string]: boolean };
  setExpandedGroups: (val: { [key: string]: boolean }) => void;
};

export const useCommonState = create<CommonStateType>((set) => ({
  isShowPopup: false,
  setShowPopup: (isShowPopup: boolean) => {
    set({ isShowPopup });
  },
  expandedGroups: {
    "Cơ bản": true,
    "Nâng Cao": true,
    "Tái sử dụng": true,
  },
  setExpandedGroups: (val: { [key: string]: boolean }) => {
    const expandedGroups = useCommonState.getState().expandedGroups;
    set({ expandedGroups: { ...expandedGroups, ...val } });
  },
}));
