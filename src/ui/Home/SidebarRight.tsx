"use client";

import React, { useState, useRef, useEffect } from "react";
import { FaDatabase, FaTimes } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import { useUserContext } from "@/contexts/UserContext";

const SidebarRight: React.FC = () => {
  const { plan, projectStorage, total_media_sizes } = useUserContext();

  // Hàm chuyển đổi từ KB sang MB
  const kbToMB = (kb: number): number => kb / 1000;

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

  // Hàm xác định lớp CSS dựa trên phần trăm sử dụng
  const getUsageClass = (usage: number) => {
    const isMax = usage >= 90;
    return isMax
      ? "bg-red-500 animate-pulse hover:bg-red-600"
      : "bg-gray-700 hover:bg-gray-600";
  };

  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const togglePopup = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
      setIsOpen(false);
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
    <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible relative">
      <Tooltip
        title={`Sử dụng lưu trữ: ${storageUsagePercent.toFixed(2)}% / 100%`}
        placement="right"
        arrow
      >
        <button
          onClick={togglePopup}
          className={`p-1.5 rounded flex items-center justify-center ${getUsageClass(
            storageUsagePercent,
          )} text-white focus:outline-none`}
        >
          <FaDatabase className="w-4 h-4" />
        </button>
      </Tooltip>

      {/* Modal Popup */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div
            ref={modalRef}
            className="bg-white text-gray-800 rounded-lg shadow-xl p-6 w-80 max-w-full relative"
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
                  title={`Media: ${mediaUsagePercent.toFixed(2)}%`}
                  placement="top"
                >
                  <div
                    className="h-4 bg-blue-500"
                    style={{ width: `${mediaUsagePercent}%` }}
                  ></div>
                </Tooltip>
                {/* Lưu trữ Dự án */}
                <Tooltip
                  title={`Dự án: ${projectUsagePercent.toFixed(2)}%`}
                  placement="top"
                >
                  <div
                    className="h-4 bg-green-500"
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
                  {mediaStorageMB.toFixed(2)} MB ({mediaUsagePercent.toFixed(2)}
                  %)
                </span>
              </div>
              {/* Lưu trữ Dự án */}
              <div className="flex justify-between items-center">
                <span className="font-medium">Lưu trữ Website:</span>
                <span>
                  {projectStorageMB.toFixed(2)} MB (
                  {projectUsagePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SidebarRight;
