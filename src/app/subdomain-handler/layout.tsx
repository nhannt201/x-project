// import { Inter } from "next/font/google";

// const inter = Inter({ subsets: ["latin"] });
export const experimental_ppr = true;

// className={inter.className}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
