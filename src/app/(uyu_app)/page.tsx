import React from "react";
import { Metadata } from "next";
import LandingPageUI from "@/ui/LandingUI";
import { getPlans } from "@/services/planUpgradeServices";

export const metadata: Metadata = {
  title: "UYU - Trình Tạo Website Tùy Chỉnh Miễn Phí",
  description:
    "UYU – trình tạo website tùy chỉnh miễn phí giúp bạn nhanh chóng xây dựng website chuyên nghiệp bằng công cụ kéo thả dễ sử dụng. Không cần lập trình. Khám phá UYU và tạo dấu ấn riêng ngay hôm nay!",
  keywords: [
    "trình tạo website tùy chỉnh",
    "thiết kế website miễn phí",
    "tạo website dễ dàng",
    "nền tảng tạo web cá nhân",
    "UYU tạo website",
    "thiết kế web không cần mã hóa",
    "giao diện thiết kế web thân thiện",
    "tính năng tạo website chuyên nghiệp",
    "công cụ thiết kế web miễn phí",
    "xây dựng website nhanh chóng",
    "giải pháp tạo website cá nhân",
    "trình tạo website trực quan",
    "uyu thiết kế web",
  ],
  robots: "index, follow",
  alternates: {
    canonical: "https://uyu.vn",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://uyu.vn",
    title: "UYU - Trình Tạo Website Tùy Chỉnh Miễn Phí",
    description:
      "UYU là trình tạo website tùy chỉnh miễn phí, cho phép bạn thiết kế trang web dễ dàng và nhanh chóng. Với giao diện người dùng thân thiện và các tính năng mạnh mẽ, UYU giúp bạn xây dựng website chuyên nghiệp mà không cần kiến thức lập trình.",
    images: [
      {
        url: "https://uyu.vn/images/1200x630.png",
        width: 1200,
        height: 630,
        alt: "UYU - Trình Tạo Website Tùy Chỉnh Miễn Phí",
      },
      {
        url: "https://uyu.vn/images/1200x1200.png",
        width: 1200,
        height: 1200,
        alt: "UYU - Trình Tạo Website Tùy Chỉnh Miễn Phí",
      },
    ],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default async function LandingPage() {
  const planData = await getPlans();
  const { data: servicePackages } = planData;
  return <LandingPageUI servicePackages={servicePackages} />;
}
