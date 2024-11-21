import React from "react";
import { FaExclamationTriangle } from "react-icons/fa";

const ErrorFallback = (props: { reset?: () => void }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center text-red-600 border-4 border-red-600">
      <div className="flex flex-col items-center justify-center">
        <FaExclamationTriangle className="text-6xl sm:text-3xl mb-4" />
        <p className="text-lg font-semibold hidden sm:block">
          Oops! Đã xảy ra lỗi trong khi tải thành phần này.
        </p>
        <p className="text-sm mt-2 hidden sm:block">
          Vui lòng thử lại hoặc liên hệ bộ phận hỗ trợ nếu lỗi vẫn tiếp tục.
        </p>
        {props.reset && (
          <button
            onClick={
              // Attempt to recover by trying to re-render the segment
              () => {
                if (props.reset) props.reset();
              }
            }
            className="mt-4 px-2 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          >
            Thử lại
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorFallback;
