import React, { useState } from "react";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";
import { ReuseComponent } from "@/types/layout";
import { useMessageStore } from "@/stores/useMessageStore";
import {
  deleteGroupComponent,
  updateGroupComponent,
} from "@/app/actions/componentActions";
import { useStateActionsStore } from "@/stores/useStateActionsStore";

interface EditReuseCompModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentReuse: ReuseComponent;
}

const EditReuseCompModal: React.FC<EditReuseCompModalProps> = ({
  isOpen,
  onClose,
  currentReuse,
}) => {
  const setMessage = useMessageStore((state) => state.setMessage);
  const setRenewReuseAPI = useStateActionsStore(
    (state) => state.setRenewReuseAPI,
  );
  const [name, setName] = useState(currentReuse.name);

  if (!isOpen) return null;

  const handleUpdate = async () => {
    if (name.length > 300) {
      setMessage({
        shown: true,
        severity: "warning",
        message: "Tên thành phần quá dài. Vui lòng chọn tên ngắn hơn",
      });
      return;
    }

    if (name.length < 10) {
      setMessage({
        shown: true,
        severity: "warning",
        message: "Tên thành phần quá ngắn. Vui lòng chọn tên dài hơn",
      });
      return;
    }

    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang cập nhật thông tin...",
    });

    await updateGroupComponent({ name, docId: currentReuse.documentId });
    setRenewReuseAPI(true);

    setMessage({
      shownBackdrop: false,
      shown: true,
      severity: "success",
      message: "Cập nhật thông tin thành phần tái sử dụng thành công!",
    });
    onClose();
  };

  const handleDelete = async () => {
    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang xóa thành phần tái sử dụng...",
    });

    await deleteGroupComponent(currentReuse.documentId);
    setRenewReuseAPI(true);

    setMessage({
      shownBackdrop: false,
      shown: true,
      severity: "success",
      message: "Đã xóa thành công thành phần tái sử dụng!",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg w-3/4 max-w-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">
            Chỉnh sửa {currentReuse.name}
          </h2>
        </div>
        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Trường nhập liệu để chỉnh sửa tên */}
          <div>
            <label
              htmlFor="component-name"
              className="block text-sm font-medium text-gray-700"
            >
              Tên thành phần
            </label>
            <input
              type="text"
              id="component-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nhập tên thành phần  mới..."
              maxLength={300}
              minLength={1}
            />
          </div>

          {/* Khu vực preview component */}
          <div>
            <h3 className="text-sm font-medium text-gray-800 mb-2">
              Xem trước
            </h3>
            <div className="border border-gray-300 rounded-md p-4   max-h-[50vh] overflow-hidden overflow-y-auto overflow-x-auto">
              <ComponentRenderer
                component={currentReuse.config}
                isEditPopup={true}
                pageOptions={[]}
              />
            </div>
          </div>
        </div>
        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-end space-x-3">
          <button
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            onClick={onClose}
          >
            Đóng
          </button>
          <button
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            onClick={handleDelete}
          >
            Xóa
          </button>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={handleUpdate}
          >
            Cập Nhật
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditReuseCompModal;
