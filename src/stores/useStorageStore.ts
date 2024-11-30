import { create } from "zustand";
import { MyMediaType } from "@/types/media";

type StorageStoreType = {
  total_media_sizes: number;
  projectStorage: number;
  setTotalMediaSize: (total_media_sizes: number) => void;
  setProjectStorage: (projectStorage: number) => void;
  projectMedia: MyMediaType;
  setProjectMedia: (media: MyMediaType) => void;
};

export const useStorageStore = create<StorageStoreType>((set) => ({
  total_media_sizes: 0,
  projectStorage: 0,
  setProjectStorage: (projectStorage: number) => {
    set({ projectStorage });
  },
  setTotalMediaSize: (total_media_sizes: number) => {
    set({ total_media_sizes });
  },
  projectMedia: { media: [], total_media_sizes: 0 },
  setProjectMedia: (media: MyMediaType) => {
    set({ projectMedia: media });
    set({ total_media_sizes: media.total_media_sizes });
  },
}));
