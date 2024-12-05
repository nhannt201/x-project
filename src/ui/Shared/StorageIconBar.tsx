import { FaDatabase, FaTimes } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import React, { useEffect, useRef, useState } from "react";
import { useUserContext } from "@/contexts/UserContext";
import { sendGTMEvent } from "@next/third-parties/google";
import { useStorageStore } from "@/stores/useStorageStore";
import { useShallow } from "zustand/react/shallow";
import { kbToMB } from "@/utils/commonUltils";

export default function StorageIconBar() {
  const { plan } = useUserContext();

  const { projectStorage, total_media_sizes } = useStorageStore(
    useShallow((state) => ({
      projectStorage: state.projectStorage,
      total_media_sizes: state.total_media_sizes,
    })),
  );

  // Tổng dung lượng lưu trữ (MB hoặc GB)
  const totalStorageMB = plan.features.storage; // Giả sử đây là MB hoặc GB

  // Dung lượng đã sử dụng (MB)
  const mediaStorageMB = kbToMB(total_media_sizes); // Lưu trữ Media (MB)
  const projectStorageMB = kbToMB(projectStorage); // Lưu trữ Dự án (MB)
  const usedStorageMB = mediaStorageMB + projectStorageMB; // Tổng đã sử dụng (MB)

  // Tính toán phần trăm sử dụng
  const storageUsagePercent = (usedStorageMB / totalStorageMB) * 100;
  const mediaUsagePercent = (mediaStorageMB / totalStorageMB) * 100;
  const projectUsagePercent = ((projectStorageMB * 10) / totalStorageMB) * 100;
  const remainingPercent = 100 - (mediaUsagePercent + projectUsagePercent);

  // Hàm xác định lớp CSS dựa trên phần trăm sử dụng cho nút button
  const getUsageClass = (usage: number) => {
    const isMax = usage >= 90;
    return isMax
      ? "bg-red-500 hover:bg-red-600"
      : "bg-gray-700 hover:bg-gray-600";
  };

  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const togglePopup = () => {
    setIsOpen((prev) => !prev);
    sendGTMEvent({
      event: "btnSidebarRightStorage",
      value: isOpen ? "open_storage" : "close_storage",
    });
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
      setIsOpen(false);
      sendGTMEvent({
        event: "btnSidebarRightStorage",
        value: "close_storage_outside",
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      // Ngăn chặn cuộn trang khi modal mở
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

  // Hàm định dạng dung lượng lưu trữ
  const formatStorage = (mb: number): string => {
    if (mb < 1) {
      const kb = mb * 1000;
      return `${Number.isInteger(kb) ? kb.toFixed(0) : kb.toFixed(2)} KB`;
    } else if (mb < 1000) {
      return `${Number.isInteger(mb) ? mb.toFixed(0) : mb.toFixed(2)} MB`;
    } else {
      const gb = mb / 1000;
      return `${Number.isInteger(gb) ? gb.toFixed(0) : gb.toFixed(2)} GB`;
    }
  };

  return (
    <div>
      <Tooltip
        title={`Lưu trữ: ${storageUsagePercent.toFixed(2)}% / 100%`}
        placement="left"
        arrow
      >
        <button
          onClick={togglePopup}
          className={`step-storage p-1.5 rounded flex items-center justify-center ${getUsageClass(
            storageUsagePercent,
          )} text-white focus:outline-none`}
        >
          <FaDatabase className="w-4 h-4" />
        </button>
      </Tooltip>

      {/* Modal Popup */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 h-full">
          <div
            ref={modalRef}
            className={`bg-white text-gray-800 rounded-lg shadow-xl p-6 w-80 max-w-full relative border-4 ${
              storageUsagePercent >= 90 ? "border-red-500" : "border-gray-300"
            }`}
          >
            {/* Nút đóng */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <FaTimes className="w-5 h-5" />
            </button>

            {/* Nội dung Modal */}
            <h3 className="text-xl font-semibold mb-4 text-center">
              Chi tiết Lưu trữ
            </h3>
            <div className="space-y-4">
              {/* Cảnh báo đầy bộ nhớ */}
              {usedStorageMB > totalStorageMB ? (
                <div className="text-red-600 text-center font-bold">
                  Bộ nhớ đã vượt quá giới hạn, vui lòng nâng cấp lên gói cao hơn
                  để tiếp tục sử dụng.
                </div>
              ) : storageUsagePercent >= 90 ? (
                <div className="text-red-600 text-center font-bold">
                  Bộ nhớ sắp đầy, vui lòng giải phóng bớt dung lượng hoặc nâng
                  cấp lên gói cao hơn.
                </div>
              ) : null}

              {/* Tổng Dung Lượng */}
              <div className="flex justify-between items-center">
                <span className="font-medium">Tổng Dung Lượng:</span>
                <span>
                  {formatStorage(usedStorageMB)} /{" "}
                  {formatStorage(totalStorageMB)}
                </span>
              </div>

              {/* Thanh Tiến Trình */}
              <div className="w-full bg-gray-200 rounded-full h-4 flex overflow-hidden">
                {/* Lưu trữ Media */}
                <Tooltip
                  title={
                    mediaStorageMB > totalStorageMB
                      ? `Media: ${mediaUsagePercent.toFixed(2)}% (Vượt quá ${formatStorage(mediaStorageMB - totalStorageMB)})`
                      : `Media: ${mediaUsagePercent.toFixed(2)}%`
                  }
                  placement="top"
                >
                  <div
                    className={`h-4 ${
                      storageUsagePercent >= 90 ? "bg-red-500" : "bg-blue-500"
                    }`}
                    style={{ width: `${mediaUsagePercent}%` }}
                  ></div>
                </Tooltip>
                {/* Lưu trữ Dự án */}
                <Tooltip
                  title={
                    projectStorageMB > totalStorageMB
                      ? `Website: ${projectUsagePercent.toFixed(2)}% (Vượt quá ${formatStorage(projectStorageMB - totalStorageMB)})`
                      : `Website: ${projectUsagePercent.toFixed(2)}%`
                  }
                  placement="top"
                >
                  <div
                    className={`h-4 ${
                      storageUsagePercent >= 90 ? "bg-red-500" : "bg-green-500"
                    }`}
                    style={{ width: `${projectUsagePercent}%` }}
                  ></div>
                </Tooltip>
                {/* Còn lại */}
                <Tooltip
                  title={`Còn lại: ${remainingPercent.toFixed(2)}%`}
                  placement="top"
                >
                  <div
                    className="h-4 bg-gray-300"
                    style={{ width: `${remainingPercent}%` }}
                  ></div>
                </Tooltip>
              </div>

              {/* Lưu trữ Media */}
              <div className="flex justify-between items-center">
                <span className="font-medium">Lưu trữ Media:</span>
                <span>
                  {formatStorage(mediaStorageMB)} (
                  {mediaUsagePercent.toFixed(2)}%)
                </span>
              </div>
              {/* Lưu trữ Dự án */}
              <div className="flex justify-between items-center">
                <span className="font-medium">Lưu trữ Website:</span>
                <span>
                  {formatStorage(projectStorageMB)} (
                  {projectUsagePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
