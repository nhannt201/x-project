import { useState } from "react";
import { ComponentType } from "@/types/layout";

interface AdvancedEditorProps {
  data: ComponentType;
  updateData: (newProps: Partial<ComponentType>) => void;
}

function AdvancedEditor({ data, updateData }: AdvancedEditorProps) {
  const [sectionIdError, setSectionIdError] = useState<string>("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    if (newName.length <= 60 && newName.length >= 1) {
      updateData({ name: newName });
    }
  };

  const handleSectionIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSectionId = e.target.value.trim();

    // Nếu trường sectionId để trống, coi như hợp lệ
    if (newSectionId === "") {
      setSectionIdError("");
      updateData({ sectionId: undefined }); // Hoặc null tùy vào cách bạn quản lý dữ liệu
      return;
    }

    // Kiểm tra định dạng: chỉ chứa chữ cái, số, dấu gạch dưới hoặc dấu gạch ngang
    const sectionIdPattern = /^[A-Za-z0-9_-]+$/;

    if (sectionIdPattern.test(newSectionId)) {
      setSectionIdError("");
      updateData({ sectionId: newSectionId });
    } else {
      setSectionIdError(
        "ID khu vực chỉ được chứa chữ cái, số, dấu gạch dưới hoặc dấu gạch ngang.",
      );
      // Bạn có thể chọn không cập nhật dữ liệu khi không hợp lệ
      // updateData({ sectionId: newSectionId });
    }
  };

  return (
    <div className="space-y-4">
      {/* Trường Tên thành phần */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tên thành phần
        </label>
        <input
          type="text"
          name="name"
          value={data.name || ""}
          onChange={handleNameChange}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-300"
          placeholder="Tên thành phần (tối đa 60 ký tự)"
        />
      </div>

      {/* Trường ID thành phần */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          ID thành phần
        </label>
        <input
          type="text"
          name="id"
          value={data.id || ""}
          readOnly
          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
        />
      </div>

      {/* Trường Section ID */}
      {data.type === "group" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ID khu vực (tùy chọn)
          </label>
          <input
            type="text"
            name="sectionId"
            value={data.sectionId || ""}
            onChange={handleSectionIdChange}
            className={`w-full border ${
              sectionIdError ? "border-red-500" : "border-gray-300"
            } rounded px-3 py-2 focus:outline-none focus:ring ${
              sectionIdError ? "focus:border-red-500" : "focus:border-blue-300"
            }`}
            placeholder="Ví dụ: about (có thể để trống)"
          />
          {sectionIdError && (
            <p className="mt-1 text-sm text-red-500">{sectionIdError}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default AdvancedEditor;
