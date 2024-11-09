// components/ProjectSettingsModal/ActionButtons.tsx

import React from "react";

interface ActionButtonsProps {
  onCancel: () => void;
  onSave: () => void;
  isDisabled: boolean;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onCancel,
  onSave,
  isDisabled,
}) => {
  return (
    <div className="mt-6 flex justify-end space-x-4">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
      >
        Hủy
      </button>
      <button
        type="button"
        onClick={onSave}
        className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          isDisabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
        disabled={isDisabled}
      >
        Lưu
      </button>
    </div>
  );
};

export default ActionButtons;
