// app/layout.tsx

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dự án website",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
