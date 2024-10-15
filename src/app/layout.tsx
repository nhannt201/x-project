// import { Inter } from "next/font/google";
import "./globals.css";
import { Metadata } from "next";
import QueryProvider from "./providers/QueryProvider";

// const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: {
        template: '%s | UYU',
        default: 'UYU',
    },
    description: "UYU Design Website",
};
// className={inter.className}
export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body suppressHydrationWarning>
                <QueryProvider>
                    {children}
                </QueryProvider>
            </body>
        </html>
    );
}