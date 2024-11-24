import "./uyuApp.css";
import { GoogleTagManager } from "@next/third-parties/google";
import React from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GoogleTagManager gtmId="G-3D43ZZT3SP" />
      <body suppressHydrationWarning>{children}</body>
    </>
  );
}
