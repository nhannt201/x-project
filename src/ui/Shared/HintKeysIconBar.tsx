import { FaQuestionCircle } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import React, { useRef, useState, useEffect } from "react";

const HintKeysIconBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const openPopup = () => {
    setIsOpen(true);
  };

  const closePopup = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closePopup();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={"w-full h-full"}>
      {/* Nút Mở Popup với Tooltip */}
      <Tooltip title="Hướng Dẫn Phím Tắt" placement="left" arrow>
        <button
          onClick={openPopup}
          className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
          aria-label="Hướng dẫn phím tắt"
        >
          <FaQuestionCircle size={16} />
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
            aria-labelledby="shortcut-popup-title"
            className="bg-white w-full max-w-2xl mx-auto p-0 rounded-lg shadow-lg relative max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()} // Ngăn sự kiện lan truyền khi nhấp vào nội dung popup
          >
            {/* Header của Popup */}
            <div className="p-6 border-b flex justify-between items-center flex-shrink-0">
              <h2
                id="shortcut-popup-title"
                className="text-2xl font-semibold text-gray-800"
              >
                Hướng Dẫn Sử Dụng Phím Tắt
              </h2>
            </div>

            {/* Nội Dung Hướng Dẫn (Content) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Cuộn Trang Sử Dụng Phím Mũi Tên Kết Hợp Shift */}
              <div>
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  1. Cuộn Trang Sử Dụng Phím Mũi Tên Kết Hợp Shift
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <strong>Shift + Mũi Tên Lên (↑):</strong> Cuộn trang lên.
                  </li>
                  <li>
                    <strong>Shift + Mũi Tên Xuống (↓):</strong> Cuộn trang
                    xuống.
                  </li>
                  <li>
                    <strong>Shift + Mũi Tên Trái (←):</strong> Cuộn trang sang
                    trái.
                  </li>
                  <li>
                    <strong>Shift + Mũi Tên Phải (→):</strong> Cuộn trang sang
                    phải.
                  </li>
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  <em>Lưu ý:</em> Giữ phím <strong>Shift</strong> để tăng tốc độ
                  cuộn.
                </p>
              </div>

              {/* 2. Di Chuyển Các Item Đã Chọn Bằng Phím Mũi Tên */}
              <div>
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  2. Di Chuyển Các Item Đã Chọn Bằng Phím Mũi Tên
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <strong>Mũi Tên Lên (↑):</strong> Di chuyển item đã chọn lên
                    trên.
                  </li>
                  <li>
                    <strong>Mũi Tên Xuống (↓):</strong> Di chuyển item đã chọn
                    xuống dưới.
                  </li>
                  <li>
                    <strong>Mũi Tên Trái (←):</strong> Di chuyển item đã chọn
                    sang trái.
                  </li>
                  <li>
                    <strong>Mũi Tên Phải (→):</strong> Di chuyển item đã chọn
                    sang phải.
                  </li>
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  <em>Cách Sử Dụng:</em> Chọn item bằng cách nhấp vào nó, sau đó
                  sử dụng phím mũi tên để di chuyển.
                </p>
              </div>

              {/* 3. Tăng Tốc Độ Di Chuyển Với Các Phím Điều Khiển Bổ Sung */}
              <div>
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  3. Tăng Tốc Độ Di Chuyển Với Các Phím Điều Khiển Bổ Sung
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    <strong>Shift + Mũi Tên:</strong> Di chuyển item với khoảng
                    cách lớn hơn.
                  </li>
                  <li>
                    <strong>Ctrl (Windows) / Command (Mac) + Mũi Tên:</strong>{" "}
                    Di chuyển item với khoảng cách rất lớn.
                  </li>
                  <li>
                    <strong>
                      Shift + Ctrl (Windows) / Shift + Command (Mac) + Mũi Tên:
                    </strong>{" "}
                    Ưu tiên di chuyển với khoảng cách lớn nhất.
                  </li>
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  <em>Lưu ý:</em>
                  <br />- <strong>Shift:</strong> Tăng khoảng cách di chuyển gấp
                  5 lần.
                  <br />- <strong>Ctrl / Command:</strong> Tăng khoảng cách di
                  chuyển gấp 10 lần.
                  <br />- Kết hợp <strong>Shift</strong> và{" "}
                  <strong>Ctrl / Command:</strong> Ưu tiên di chuyển với khoảng
                  cách lớn hơn.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t flex-shrink-0 flex justify-end">
              <button
                type="button"
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
                onClick={closePopup}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HintKeysIconBar;
