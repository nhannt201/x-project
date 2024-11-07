import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import debounce from "lodash/debounce";
import { FaTimes } from "react-icons/fa";
import { savePageConfigAction } from "@/app/actions/pageActions";
import { PageSettings } from "@/types/settings";
import { isValidCustomPath } from "@/utils/layoutUtils";
import { LIST_FONTS } from "@/utils/constant";
import { PageOption } from "@/types/page";

interface PageSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  currentSettings: PageSettings;
  pageOptions: PageOption[];
}

const PageSettingsDialog: React.FC<PageSettingsDialogProps> = ({
  open,
  onClose,
  currentSettings,
  pageOptions,
}) => {
  const router = useRouter();
  const { projectId, pageId } = useParams<{
    projectId: string;
    pageId: string;
  }>();

  const [settings, setSettings] = useState<PageSettings>(currentSettings);

  // Sử dụng giá trị tiếng Anh cho activeTab
  const [activeTab, setActiveTab] = useState<"general" | "advanced">("general");

  const [customPathValid, setCustomPathValid] = useState<boolean>(true);
  const [customPathError, setCustomPathError] = useState<string>("");
  const [isCheckingPath, setIsCheckingPath] = useState<boolean>(false);

  // Thêm trạng thái cho Tiêu Đề Trang
  const [titleValid, setTitleValid] = useState<boolean>(true);
  const [titleError, setTitleError] = useState<string>("");

  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setSettings(currentSettings);
      setActiveTab("general");

      // Reset các trạng thái liên quan đến đường dẫn tùy chỉnh và tiêu đề
      setCustomPathValid(true);
      setCustomPathError("");
      setIsCheckingPath(false);
      setTitleValid(true);
      setTitleError("");
      setIsSaving(false);
    }
  }, [open, currentSettings]);

  // Sử dụng useCallback và debounce từ lodash
  const validateCustomPath = useCallback(
    debounce(async (path: string) => {
      const trimmedPath = path.trim();

      // Nếu đường dẫn chưa thay đổi so với đường dẫn hiện tại, bỏ qua kiểm tra
      if (trimmedPath === currentSettings.path) {
        setCustomPathValid(true);
        setCustomPathError("");
        setIsCheckingPath(false);
        return;
      }

      if (!isValidCustomPath(trimmedPath)) {
        setCustomPathValid(false);
        setCustomPathError(
          "Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Chỉ sử dụng chữ cái, số, dấu gạch ngang (-), dấu gạch dưới (_), dấu chấm (.), và dấu gạch chéo (/).",
        );
        setIsCheckingPath(false);
        return;
      }

      setIsCheckingPath(true);
      try {
        // const response = await checkCustomPathAction(projectId, trimmedPath);
        const exists = pageOptions.find((page) => page.path === trimmedPath);
        if (exists && currentSettings.path !== trimmedPath) {
          setCustomPathValid(false);
          setCustomPathError(
            "Đường dẫn đã tồn tại, vui lòng nhập một đường dẫn khác.",
          );
        } else {
          setCustomPathValid(true);
          setCustomPathError("");
        }
      } catch {
        setCustomPathValid(false);
        setCustomPathError("Lỗi kiểm tra đường dẫn. Vui lòng thử lại sau.");
      } finally {
        setIsCheckingPath(false);
      }
    }, 500),
    [projectId, currentSettings.path],
  );

  // Gọi hàm validateCustomPath khi settings.path thay đổi
  useEffect(() => {
    if (!open)
      return () => {
        validateCustomPath.cancel();
      };

    validateCustomPath(settings.path.trim());
    // Hủy debounce khi component unmount
    return () => {
      validateCustomPath.cancel();
    };
  }, [settings.path, validateCustomPath, open]);

  // Thêm hàm kiểm tra Tiêu Đề Trang
  const validateTitle = useCallback(() => {
    const trimmedTitle = settings.title.trim();
    if (trimmedTitle === "") {
      setTitleValid(false);
      setTitleError("Tiêu đề trang không được để trống.");
      return false;
    } else {
      setTitleValid(true);
      setTitleError("");
      return true;
    }
  }, [settings.title]);

  // Gọi hàm validateTitle khi settings.title thay đổi
  useEffect(() => {
    if (!open) return;

    validateTitle();
  }, [settings.title, validateTitle, open]);

  const handleSave = async () => {
    // Kiểm tra đường dẫn tùy chỉnh và tiêu đề trước khi lưu
    const isTitleOkay = validateTitle();
    if (!customPathValid || !isTitleOkay) {
      // Không hiển thị alert nếu đã có thông báo lỗi ở giao diện
      return;
    }

    if (isCheckingPath) {
      alert("Vui lòng đợi kết quả kiểm tra đường dẫn.");
      return;
    }

    if (!customPathValid) {
      alert("Vui lòng nhập một đường dẫn hợp lệ.");
      return;
    }

    setIsSaving(true);

    try {
      await savePageConfigAction(pageId, projectId, {
        config: settings,
      });
      router.refresh();
      onClose();
    } catch {
      alert("Lưu không thành công, vui lòng thử lại sau.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  // Xác định xem có thể lưu hay không
  const canSave =
    !isSaving &&
    customPathValid &&
    titleValid &&
    settings.title.trim() !== "" &&
    settings.path.trim() !== "" &&
    !isCheckingPath;

  return (
    <>
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-3xl p-6 relative flex flex-col h-[80vh]">
            <button
              onClick={handleCancel}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              aria-label="Đóng"
            >
              <FaTimes className="h-5 w-5" />
            </button>

            <h2 className="text-2xl font-semibold mb-4">Cài Đặt Trang</h2>

            <div className="border-b border-gray-200 mb-4">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab("general")}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "general"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Chung
                </button>
                <button
                  onClick={() => setActiveTab("advanced")}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "advanced"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Nâng cao
                </button>
              </nav>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6">
              {activeTab === "advanced" && (
                <>
                  <div>
                    <label htmlFor="pageFont" className="block text-gray-700">
                      Phông Chữ:
                    </label>
                    <select
                      id="pageFont"
                      value={settings.font || ""}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          font: e.target.value,
                        }))
                      }
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                    >
                      <option value="" className={`font-sans`}>
                        Mặc định
                      </option>
                      {LIST_FONTS.map((font) => (
                        <option
                          key={font.value}
                          value={font.value}
                          className={`font-${font.value}`}
                        >
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="layoutHeight"
                      className="block text-gray-700"
                    >
                      Chiều Cao Bố Cục (px):
                    </label>
                    <input
                      type="number"
                      id="layoutHeight"
                      value={settings.height}
                      onChange={(e) => {
                        let value = parseInt(e.target.value, 10);
                        if (!isNaN(value)) {
                          if (value > 5000) {
                            value = 5000;
                          }

                          if (value < 0) {
                            value = 0;
                          }

                          setSettings((prev) => ({
                            ...prev,
                            height: value,
                          }));
                        }
                      }}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                      min="0"
                      max="5000"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="layoutColor"
                      className="block text-gray-700"
                    >
                      Màu Bố Cục:
                    </label>
                    <input
                      type="color"
                      id="layoutColor"
                      value={settings.backgroundColor}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          backgroundColor: e.target.value,
                        }))
                      }
                      className="mt-1 w-16 h-10 border-none p-0"
                    />
                  </div>

                  <div>
                    <label htmlFor="customPath" className="block text-gray-700">
                      Đường Dẫn Tùy Chỉnh:
                    </label>
                    <div className="flex items-center">
                      <input
                        type="text"
                        id="customPath"
                        value={settings.path}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            path: e.target.value, // Sửa từ customPath thành path
                          }))
                        }
                        className={`mt-1 w-full px-3 py-2 border ${
                          customPathValid ? "border-gray-300" : "border-red-500"
                        } rounded-md focus:outline-none focus:ring focus:ring-blue-200`}
                        placeholder="Nhập đường dẫn tùy chỉnh, ví dụ: about-us hoặc products/item-1"
                      />
                    </div>

                    {isCheckingPath && (
                      <p className="text-sm text-gray-500 mt-1">
                        Đang kiểm tra đường dẫn...
                      </p>
                    )}
                    {!isCheckingPath && customPathError && (
                      <p className="text-sm text-red-500 mt-1">
                        {customPathError}
                      </p>
                    )}
                    {!isCheckingPath && customPathValid && settings.path && (
                      <p className="text-sm text-gray-500 mt-1">
                        Đường dẫn sẽ có dạng: <strong>/{settings.path}</strong>
                      </p>
                    )}
                  </div>
                </>
              )}

              {activeTab === "general" && (
                <>
                  <div>
                    <label htmlFor="pageTitle" className="block text-gray-700">
                      Tiêu Đề Trang:
                    </label>
                    <input
                      type="text"
                      id="pageTitle"
                      value={settings.title}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      className={`mt-1 w-full px-3 py-2 border ${
                        titleValid ? "border-gray-300" : "border-red-500"
                      } rounded-md focus:outline-none focus:ring focus:ring-blue-200`}
                      placeholder="Tiêu Đề Trang"
                    />
                    {!titleValid && (
                      <p className="text-sm text-red-500 mt-1">{titleError}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pageDescription"
                      className="block text-gray-700"
                    >
                      Mô Tả Trang:
                    </label>
                    <textarea
                      id="pageDescription"
                      value={settings.description}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                      rows={3}
                      placeholder="Mô Tả Trang"
                    ></textarea>
                  </div>

                  {/* Trường Keywords được thêm vào đây */}
                  <div>
                    <label
                      htmlFor="pageKeywords"
                      className="block text-gray-700"
                    >
                      Từ Khóa Tìm Kiếm Trang:
                    </label>
                    <input
                      type="text"
                      id="pageKeywords"
                      value={settings.keywords || ""}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          keywords: e.target.value,
                        }))
                      }
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-200"
                      placeholder="Nhập từ khóa, ngăn cách bằng dấu phẩy"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-2">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className={`px-4 py-2 rounded transition-colors duration-200 ${
                  isSaving
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                }`}
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={!canSave}
                className={`px-4 py-2 rounded transition-colors duration-200 ${
                  !canSave || isSaving
                    ? "bg-blue-300 text-white cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                {isSaving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PageSettingsDialog;
