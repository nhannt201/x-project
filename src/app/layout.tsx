// import { Inter } from "next/font/google";
import "./globals.css";

// const inter = Inter({ subsets: ["latin"] });
export const experimental_ppr = true


// className={inter.className}
export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="vi" className="!scroll-smooth">
            <body suppressHydrationWarning>
                {children}
            </body>
        </html>
    );
}