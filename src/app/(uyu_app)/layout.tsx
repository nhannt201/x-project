import "../../styles/uyuApp.css";
import { GoogleTagManager } from "@next/third-parties/google";
import React from "react";
import StyledComponentsRegistry from "@/lib/registry";
import { GoogleAnalytics } from "@next/third-parties/google";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isProduction = process.env.NODE_ENV === "production";

  return (
    <>
      {isProduction && (
        <>
          <GoogleTagManager
            gtmId={process.env.GOOGLE_TAG_MANAGER_ID ?? "GTM-T7T2DCQW"}
          />
          <GoogleAnalytics
            gaId={process.env.GOOGLE_ANALYTICS_ID ?? "G-3D43ZZT3SP"}
          />
        </>
      )}
      <body suppressHydrationWarning>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </>
  );
}
