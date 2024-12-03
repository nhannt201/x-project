import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Xem trước giao diện mẫu | UYU",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
