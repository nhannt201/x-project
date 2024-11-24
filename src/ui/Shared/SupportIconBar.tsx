import { FaTimes, FaFacebook } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import React, { useRef, useState } from "react";
import { BiSupport } from "react-icons/bi";

import Image from "next/image";
import Link from "next/link";
import { sendGTMEvent } from "@next/third-parties/google";

const SupportIconBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const openPopup = () => {
    setIsOpen(true);
    sendGTMEvent({ event: "btnSidebarRightSupport", value: "open_support" });
  };

  const closePopup = () => {
    setIsOpen(false);
    sendGTMEvent({ event: "btnSidebarRightSupport", value: "close_support" });
  };

  return (
    <div className={"w-full h-full"}>
      {/* Nút Mở Popup với Tooltip */}
      <Tooltip title="Hỗ Trợ" placement="left" arrow>
        <button
          onClick={openPopup}
          className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
          aria-label="Hỗ Trợ"
        >
          <BiSupport size={16} />
        </button>
      </Tooltip>

      {/* Overlay và Popup Nội Dung */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center"
          onClick={closePopup} // Khi nhấp vào overlay, đóng popup
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-popup-title"
            className="bg-white w-11/12 max-w-md mx-auto p-6 rounded-lg shadow-lg relative"
            onClick={(e) => e.stopPropagation()} // Ngăn sự kiện lan truyền khi nhấp vào nội dung popup
          >
            {/* Nút Đóng */}
            <button
              onClick={closePopup}
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-800 focus:outline-none"
              aria-label="Đóng Popup"
            >
              <FaTimes className="w-5 h-5" />
            </button>

            {/* Tiêu Đề */}
            <h2
              id="support-popup-title"
              className="text-xl font-semibold mb-4 text-gray-800"
            >
              Hỗ Trợ Khách Hàng
            </h2>

            {/* Nội Dung Hỗ Trợ */}
            <div className="space-y-6">
              {/* Liên hệ qua Facebook */}
              <div className="flex items-center">
                <FaFacebook className="text-blue-600 mr-2" size={24} />
                <Link
                  href="https://m.me/5canh" // Thay đổi URL theo trang Facebook của bạn
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                  onClick={() => {
                    sendGTMEvent({
                      event: "btnSupportFacebook",
                      value: "facebook",
                    });
                  }}
                >
                  Liên hệ qua Facebook
                </Link>
              </div>

              {/* Liên hệ qua Zalo */}
              <div className="flex items-center">
                <Image
                  src="/images/zaloIcon.ico"
                  alt={"Zalo Support"}
                  width={24}
                  height={24}
                  className="text-blue-600 mr-2"
                  priority
                />
                <Link
                  href="https://zalo.me/2043195041151958529" // Thay đổi URL hoặc ID Zalo của bạn
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                  onClick={() => {
                    sendGTMEvent({ event: "btnSupportZalo", value: "zalo" });
                  }}
                >
                  Liên hệ qua Zalo
                </Link>
              </div>

              {/* Mã QR Code */}
              <div className="border-t border-gray-300 pt-4">
                <h3 className="text-lg font-medium text-gray-700 mb-2">
                  Quét Mã QR để Liên hệ
                </h3>
                <div className="flex justify-center">
                  <Image
                    src={"/images/zaloSupport.jpg"}
                    alt="QR Code liên hệ"
                    width={500}
                    height={500}
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportIconBar;
