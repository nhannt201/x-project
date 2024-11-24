import { FaComments, FaTimes } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import React, { useRef, useState } from "react";
import { useMessageStore } from "@/stores/useMessageStore";
import { sendUserFeedback } from "@/app/actions/usersActions";
import { sendGTMEvent } from "@next/third-parties/google";

const FeedbackIconBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  const setMessage = useMessageStore((state) => state.setMessage);

  // Hàm mở Popup
  const openPopup = () => {
    setIsOpen(true);
    sendGTMEvent({ event: "btnSidebarRightFeedback", value: "open_feedback" });
  };

  // Hàm đóng Popup
  const closePopup = () => {
    setIsOpen(false);
    sendGTMEvent({ event: "btnSidebarRightFeedback", value: "close_feedback" });
  };

  // Hàm xử lý gửi phản hồi
  const handleFeedback = async () => {
    if (feedback.length > 1000) {
      setMessage({
        shown: true,
        severity: "warning",
        message: "Góp ý/báo lỗi quá dài, vui lòng viết ngắn gọn hơn.",
        shownBackdrop: false,
      });
      sendGTMEvent({
        event: "btnSidebarRightFeedback",
        value: "feedback_too_long",
      });
      return;
    }

    if (feedback.length < 10) {
      setMessage({
        shown: true,
        severity: "warning",
        message: "Góp ý/báo lỗi quá ngắn, vui lòng viết đầy đủ hơn.",
        shownBackdrop: false,
      });
      sendGTMEvent({
        event: "btnSidebarRightFeedback",
        value: "feedback_too_short",
      });
      return;
    }

    setMessage({
      backDropMessage: "Đang gửi góp ý/báo lỗi...",
      shownBackdrop: true,
    });

    try {
      await sendUserFeedback(feedback);

      setFeedback("");
      closePopup();

      setMessage({
        shown: true,
        severity: "success",
        message:
          "Góp ý/Báo lỗi đã được gửi thành công. Cảm ơn bạn đã phản hồi!",
        shownBackdrop: false,
      });
      sendGTMEvent({
        event: "btnSidebarRightFeedback",
        value: "feedback_send",
      });
    } catch {
      setMessage({
        shown: true,
        severity: "error",
        message:
          "Đã xảy ra lỗi, không thể gửi phản hồi vào lúc này. Vui lòng thử lại sau!",
        shownBackdrop: false,
      });
    }
  };

  return (
    <div className={"w-full h-full"}>
      {/* Nút Mở Popup với Tooltip */}
      <Tooltip title="Gửi Góp Ý/Báo Lỗi" placement="left" arrow>
        <button
          onClick={openPopup}
          className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
          aria-label="Gửi Phản Hồi/Báo Lỗi"
        >
          <FaComments size={16} />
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
            aria-labelledby="feedback-popup-title"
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
              id="feedback-popup-title"
              className="text-xl font-semibold mb-4 text-gray-800"
            >
              Góp Ý/Báo Lỗi
            </h2>

            {/* Biểu Mẫu */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nội Dung Góp Ý
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring focus:border-blue-300"
                  placeholder="Nhập góp ý hoặc báo lỗi"
                  maxLength={1000}
                  minLength={10}
                ></textarea>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleFeedback}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none"
                >
                  Gửi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackIconBar;
