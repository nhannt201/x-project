import React from "react";

interface ModelConfirmProps {
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  content: string;
}

export default function ModelConfirm({
  title,
  content,
  onCancel,
  onConfirm,
}: ModelConfirmProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-60">
      <div className="bg-white rounded-lg shadow-lg w-80">
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold mb-2">{title}</h2>
          <p className="text-gray-700">{content}</p>
        </div>
        <div className="px-6 py-4 flex justify-end space-x-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors duration-200"
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
}
