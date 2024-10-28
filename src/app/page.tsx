import React from "react";
import { Metadata } from "next";
import LandingPageUI from "@/ui/LandingPage/LandingUI";

export const metadata: Metadata = {
  title: "UYU - Nền Tảng Thiết Kế Website",
  description:
    "UYU giúp bạn tạo ra những trang web đẹp mắt và chuyên nghiệp một cách dễ dàng với giao diện thân thiện và tính năng đa dạng. Bắt đầu thiết kế website ngay hôm nay với UYU!",
  keywords: [
    "thiết kế web",
    "nền tảng thiết kế website",
    "tạo website dễ dàng",
    "UYU",
    "thiết kế website chuyên nghiệp",
    "giao diện thân thiện",
    "tính năng đa dạng",
    "công cụ thiết kế web",
    "website đẹp mắt",
    "thiết kế web nhanh chóng",
    "thiết kế website miễn phí",
  ],
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://uyu.vn",
    title: "Nền Tảng Thiết Kế Website UYU",
    description:
      "UYU giúp bạn tạo ra những trang web đẹp mắt và chuyên nghiệp một cách dễ dàng với giao diện thân thiện và tính năng đa dạng.",
    images: [
      {
        url: "https://www.uyu.com/images/1200x630.png",
        width: 1200,
        height: 630,
        alt: "UYU - Nền Tảng Thiết Kế Website",
      },
      {
        url: "https://www.uyu.com/images/1200x1200.png",
        width: 1200,
        height: 1200,
        alt: "UYU - Nền Tảng Thiết Kế Website",
      },
    ],
  },
  icons: {
    icon: [
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        url: "/icons/favicon-32x32.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        url: "/icons/favicon-16x16.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        url: "/icons/apple-touch-icon.png",
      },
    ],
    shortcut: "/icons/favicon.ico",
  },
  manifest: "/site.webmanifest",
};

export default function LandingPage() {
  return <LandingPageUI />;
}
