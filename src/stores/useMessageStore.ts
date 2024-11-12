import { create } from "zustand";

interface ShowMessage {
  shown?: boolean;
  shownBackdrop?: boolean;
  message?: string;
  severity?: "success" | "info" | "warning" | "error";
  backDropMessage?: string;
}

type MessageStoreType = {
  message: ShowMessage;
  setMessage: (message: ShowMessage) => void;
};

export const useMessageStore = create<MessageStoreType>((set) => ({
  message: {
    shown: false,
    shownBackdrop: false,
    message: "",
    backDropMessage: "Đang lưu...",
  },
  setMessage: (message: Partial<ShowMessage>) => {
    const currentMessage = useMessageStore.getState().message;
    set({ message: { ...currentMessage, ...message } });
  },
}));
