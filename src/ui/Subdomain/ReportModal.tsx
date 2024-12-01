import React, { useState, useEffect } from "react";
import { saveReport } from "@/actions/firebaseActions";
import { FaTimes } from "react-icons/fa";

interface ReportModalProps {
  onClose: () => void;
  reportId: number;
}

const ReportModal: React.FC<ReportModalProps> = ({ onClose, reportId }) => {
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [currentURL, setCurrentURL] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentURL(window.location.href);
    }
  }, []);

  const handleReport = async () => {
    if (reason.trim()) {
      await saveReport({ reason, url: currentURL, projectId: reportId });
      setSubmitted(true);
    } else {
      alert("Vui lòng nhập lý do báo cáo.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-8 rounded-md w-10/12 max-w-2xl relative shadow-lg">
        <button
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 transition-colors duration-200"
          onClick={onClose}
        >
          <FaTimes size={20} />
        </button>
        {!submitted ? (
          <>
            <h2 className="text-xl text-gray-950 font-bold mb-6">
              Báo cáo vi phạm
            </h2>
            <textarea
              className="w-full border border-gray-300 rounded-md p-3 mb-6 resize-none h-40 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              placeholder="Nhập lý do báo cáo (tối đa 3000 ký tự)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={3000}
            />
            <div className="flex justify-end space-x-3">
              <button
                className="px-5 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200"
                onClick={onClose}
              >
                Hủy
              </button>
              <button
                className="px-5 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200"
                onClick={handleReport}
              >
                Gửi báo cáo
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <h2 className="text-xl text-gray-950 font-bold mb-4">
              Cảm ơn bạn đã góp phần xây dựng internet lành mạnh!
            </h2>
            <p className="mb-6 text-gray-950">
              Báo cáo của bạn đã được ghi nhận. Chúng tôi cam kết xử lý để góp
              phần xây dựng một không gian mạng an toàn, văn minh và tích cực
              hơn.
            </p>
            <button
              className="px-5 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors duration-200"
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
