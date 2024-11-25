import StyledComponentsRegistry from "@/lib/registry";
import React from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <body suppressHydrationWarning>
      <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
    </body>
  );
}
