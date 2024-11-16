"use client";

import { useMessageStore } from "@/stores/useMessageStore";
import { Alert, Backdrop, CircularProgress, Snackbar } from "@mui/material";
import React, { ReactNode } from "react";

export default function MessageWrapper({ children }: { children: ReactNode }) {
  const message = useMessageStore((state) => state.message);
  const setMessage = useMessageStore((state) => state.setMessage);

  const handleCloseMessage = () => {
    setMessage({ ...message, shown: false, shownBackdrop: false });
  };

  return (
    <div>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={Boolean(message.shownBackdrop)}
      >
        <div className="flex items-center space-x-2">
          <CircularProgress color="inherit" />
          <span>{message.backDropMessage}</span>
        </div>
      </Backdrop>
      {children}
      <Snackbar
        open={message.shown}
        autoHideDuration={message.duration || 2500}
        onClose={handleCloseMessage}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseMessage}
          severity={message.severity}
          sx={{ width: "100%" }}
        >
          {message.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
