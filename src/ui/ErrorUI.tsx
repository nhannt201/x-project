"use client";

import Link from "next/link";
import Image from "next/image";
import Footer from "@/ui/Secured/Footer";
import logo from "../../public/images/logo.png";

export default function ErrorUI(props: { reset?: () => void }) {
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
        <h2 className="text-5xl font-bold mb-4">Có lỗi xảy ra</h2>
        <p className="text-lg text-gray-300 mb-8">
          Chúng tôi không thể tải trang này. Vui lòng thử lại sau.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href={"/"} prefetch>
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-200">
              Trở về trang chủ
            </button>
          </Link>
          {props.reset && (
            <button
              onClick={props.reset}
              className="bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition duration-200"
            >
              Thử lại
            </button>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
