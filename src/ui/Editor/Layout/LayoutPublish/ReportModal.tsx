import React, { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";

interface ReportModalProps {
  onClose: () => void;
}

const ReportModal: React.FC<ReportModalProps> = ({ onClose }) => {
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [currentURL, setCurrentURL] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentURL(window.location.href);
    }
  }, []);

  const handleReport = () => {
    if (reason.trim()) {
      // Thay thế console.log bằng API hoặc xử lý báo cáo thực tế
      console.log("Lý do báo cáo:", reason);
      console.log("URL trang hiện tại:", currentURL);
      setSubmitted(true);
    } else {
      alert("Vui lòng nhập lý do báo cáo.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-6 rounded-md w-11/12 max-w-md relative">
        {!submitted ? (
          <>
            <h2 className="text-lg text-gray-950 font-bold mb-4">
              Báo cáo vi phạm
            </h2>
            <textarea
              className="w-full border border-gray-300 rounded-md p-2 mb-4 resize-none h-32 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              placeholder="Nhập lý do báo cáo..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex justify-end space-x-2">
              <button
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200"
                onClick={handleReport}
              >
                Gửi báo cáo
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h2 className="text-lg text-gray-950 font-bold mb-4">
              Cảm ơn bạn đã báo cáo!
            </h2>
            <p className="mb-4 text-gray-950">
              Chúng tôi đã nhận được báo cáo của bạn.
            </p>
            <button
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200"
              onClick={onClose}
            >
              Đóng
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportModal;
