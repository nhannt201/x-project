import React from "react";

export default function ConfirmLeavePage({
  onConfirmLeavePage,
  onCancel,
}: {
  onConfirmLeavePage: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
        <h2 className="text-xl font-semibold mb-4">Xác nhận chuyển trang</h2>
        <p className="mb-6">
          Bạn có các thay đổi chưa lưu. Bạn có chắc chắn muốn chuyển trang
          không?
        </p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Hủy
          </button>
          <button
            onClick={onConfirmLeavePage}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Tiếp tục
          </button>
        </div>
      </div>
    </div>
  );
}
