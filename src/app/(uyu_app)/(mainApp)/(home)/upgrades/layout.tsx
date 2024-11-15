// app/layout.tsx

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nâng cấp dịch vụ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
