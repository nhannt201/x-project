import NotFound from "@/ui/NotFoundUI";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Oops! Không tìm thấy!",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFoundPage() {
  return <NotFound />;
}
