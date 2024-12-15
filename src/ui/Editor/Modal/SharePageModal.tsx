import React, { useState, useRef, useEffect, useMemo } from "react";
import { FaTimes, FaCopy } from "react-icons/fa";
import { useUserContext } from "@/contexts/UserContext";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { decryptHook } from "@/utils/clientEncryption";
import { usePageStore } from "@/stores/usePageStore";
import Tooltip from "@mui/material/Tooltip";
import { IoShareSocial } from "react-icons/io5";
import { useMessageStore } from "@/stores/useMessageStore";

export default function SharePageModal() {
  const { publicKey } = useUserContext();
  const { data } = useProjectContext();

  const { currentDomain } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const config = usePageStore((state) => state.config);
  const url = `${currentDomain.fullPath.subdomain}/${config.path}`;

  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [iframeWidth, setIframeWidth] = useState<string>("100%");
  const [iframeHeight, setIframeHeight] = useState<string>("500");

  const togglePopup = () => setIsOpen((prev) => !prev);

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const iframeCode = `<iframe src="${url}?iframe_source=true" width="${iframeWidth}" height="${iframeHeight}" ></iframe>`;

  const setMessage = useMessageStore((state) => state.setMessage);

  const handleCopyIframe = async () => {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setMessage({
        message: "Đã sao chép mã nhúng vào clipboard!",
        shown: true,
        severity: "success",
      });
    } catch {
      setMessage({
        message:
          "Đã xảy ra lỗi, không thể sao chép mã nhúng vào lúc này. Vui lòng thử lại sau.",
        shown: true,
        severity: "error",
      });
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setMessage({
        message: "Đã sao chép đường dẫn trang vào clipboard!",
        shown: true,
        severity: "success",
      });
    } catch {
      setMessage({
        message:
          "Đã xảy ra lỗi, không thể sao chép đường dẫn trang vào lúc này. Vui lòng thử lại sau.",
        shown: true,
        severity: "error",
      });
    }
  };

  return (
    <div className="relative inline-block">
      <Tooltip title={`Chia sẻ trang`} placement="bottom" arrow>
        <button
          onClick={togglePopup}
          className="p-1.5 rounded flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white focus:outline-none"
        >
          <IoShareSocial className="w-4 h-4" />
        </button>
      </Tooltip>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 h-full">
          <div
            ref={modalRef}
            className="bg-white text-gray-800 rounded-lg shadow-xl p-6 w-96 max-w-full relative"
          >
            {/* Nút đóng */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <FaTimes className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-semibold mb-4 text-center">
              Chia sẻ trang
            </h3>

            {/* Đường dẫn trang */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Đường dẫn trang:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={url}
                  readOnly
                  className="w-full border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 pr-8"
                />
                <button
                  onClick={handleCopyUrl}
                  className="absolute inset-y-0 right-0 flex items-center pr-2 text-gray-600 hover:text-gray-800 focus:outline-none"
                  title="Sao chép đường dẫn"
                >
                  <FaCopy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tuỳ chỉnh kích thước */}
            <div className="flex space-x-4 mb-4">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">
                  Chiều rộng (width):
                </label>
                <input
                  type="text"
                  value={iframeWidth}
                  onChange={(e) => setIframeWidth(e.target.value)}
                  className="w-full border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="VD: 100% hoặc 600"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">
                  Chiều cao (height):
                </label>
                <input
                  type="text"
                  value={iframeHeight}
                  onChange={(e) => setIframeHeight(e.target.value)}
                  className="w-full border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="VD: 500"
                />
              </div>
            </div>

            {/* Mã nhúng iframe */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Mã nhúng (iframe):
              </label>
              <div className="relative">
                <textarea
                  value={iframeCode}
                  readOnly
                  className="w-full border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none h-20 resize-none"
                ></textarea>
                <button
                  onClick={handleCopyIframe}
                  className="absolute top-1 right-1 p-1 text-gray-600 hover:text-gray-800 focus:outline-none"
                  title="Sao chép mã nhúng"
                >
                  <FaCopy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Nút đóng */}
            <div className="text-right">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 focus:outline-none"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
