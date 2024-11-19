"use client";

import Link from "next/link";
import Image from "next/image";
import Footer from "@/ui/Secured/Footer";
import logo from "../../public/images/logo.png";

export default function MaintenanceUI({
  message = "Nền tảng đang trong quá trình bảo trì. Vui lòng quay lại sau.",
  target = "/",
  buttonContent = "Trở về trang chủ",
}: {
  message?: string;
  target?: string;
  buttonContent?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900 text-white">
      <Image
        src={logo}
        alt="Logo UYU"
        width={300} // Bạn có thể điều chỉnh kích thước logo nếu cần
        height={70}
        className="object-contain mb-8"
        priority
      />
      <div className="text-center px-4">
        <h2 className="text-5xl font-bold mb-4">Chúng tôi đang bảo trì</h2>
        <p className="text-lg text-gray-300 mb-8">{message}</p>
        <Link href={target} prefetch>
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-200">
            {buttonContent}
          </button>
        </Link>
      </div>
      <Footer />
    </div>
  );
}
