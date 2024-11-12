// stores/useComponentStore.ts

import { create } from "zustand";
import { ComponentType } from "@/types/layout";
import { ViewType, ActiveEditorTab } from "@/types/editor";
import { useProjectStore } from "./useProjectStore";

// Định nghĩa kiểu cho trạng thái và hành động trong store
interface ComponentStoreState {
  // Trạng thái liên quan đến components
  lgComponents: ComponentType[];
  smComponents: ComponentType[];
  xsComponents: ComponentType[];
  activeView: ViewType;
  showPreview: boolean;
  selectedComponent: string | null;
  activeTab: ActiveEditorTab | null;
  isProjectSettingsOpen: boolean;

  // Hành động để cập nhật trạng thái
  initializeComponents: () => void;
  setLgComponents: (components: ComponentType[]) => void;
  setSmComponents: (components: ComponentType[]) => void;
  setXsComponents: (components: ComponentType[]) => void;
  setActiveView: (view: ViewType) => void;
  setShowPreview: (show: boolean) => void;
  setSelectedComponent: (id: string | null) => void;
  setActiveTab: (tab: ActiveEditorTab | null) => void;
  setIsProjectSettingsOpen: (open: boolean) => void;
  handleSyncClick: () => void;
}

export const useComponentStore = create<ComponentStoreState>((set, get) => ({
  // Khởi tạo trạng thái mặc định
  lgComponents: [],
  smComponents: [],
  xsComponents: [],
  activeView: "desktop",
  showPreview: false,
  selectedComponent: null,
  activeTab: null,
  isProjectSettingsOpen: false,

  // Hành động để khởi tạo components từ currentPage
  initializeComponents: () => {
    const currentPage = useProjectStore.getState().currentPage;
    if (!currentPage) {
      set({ lgComponents: [], smComponents: [], xsComponents: [] });
      return;
    }

    const { data } = currentPage;
    const lg = Array.isArray(data.lg) ? data.lg : [];
    const sm = Array.isArray(data.sm) && data.sm.length > 0 ? data.sm : lg;
    const xs = Array.isArray(data.xs) && data.xs.length > 0 ? data.xs : lg;

    set({ lgComponents: lg, smComponents: sm, xsComponents: xs });
  },

  // Các hành động để cập nhật components
  setLgComponents: (components) => set({ lgComponents: components }),
  setSmComponents: (components) => set({ smComponents: components }),
  setXsComponents: (components) => set({ xsComponents: components }),
  setActiveView: (view) => set({ activeView: view }),
  setShowPreview: (show) => set({ showPreview: show }),
  setSelectedComponent: (id) => set({ selectedComponent: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setIsProjectSettingsOpen: (open) => set({ isProjectSettingsOpen: open }),

  // Hành động đồng bộ sm và xs với lg
  handleSyncClick: () => {
    const { lgComponents } = get();
    set({ smComponents: [...lgComponents], xsComponents: [...lgComponents] });
  },
}));
