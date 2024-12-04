import { create } from "zustand";

interface CompSection {
  [key: string]: string;
}

type CompSectionStoreType = {
  sectionIds: CompSection;
  setSectionIds: (ids: CompSection) => void;
};

export const useCompSectionStore = create<CompSectionStoreType>((set) => ({
  sectionIds: {},
  setSectionIds: (newIds: CompSection) => {
    const currentIds = useCompSectionStore.getState().sectionIds;
    set({ sectionIds: { ...currentIds, ...newIds } });
  },
}));
