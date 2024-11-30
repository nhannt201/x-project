import "../../styles/uyuApp.css";
import { GoogleTagManager } from "@next/third-parties/google";
import React from "react";
import StyledComponentsRegistry from "@/lib/registry";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GoogleTagManager
        gtmId={process.env.GOOGLE_TAG_MANAGER_ID ?? "GTM-T7T2DCQW"}
      />
      <body suppressHydrationWarning>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </>
  );
}
