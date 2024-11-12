import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import debounce from "lodash/debounce";
import { FaTimes } from "react-icons/fa";
import { saveThumbnailAndConfigAction } from "@/app/actions/pageActions";
import { isValidCustomPath, isValidKeywordPath } from "@/utils/layoutUtils";

import GeneralSettings from "./PageSetting/GeneralSettings";
import AdvancedSettings from "./PageSetting/AdvancedSettings";
import { useProjectStore } from "@/stores/useProjectStore";
import { useShallow } from "zustand/react/shallow";
import { convertPageOptions } from "@/utils/projectUltils";
import { usePageSettingsStore } from "@/stores/usePageSettingsStore";

interface PageSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

const PageSettingsDialog: React.FC<PageSettingsDialogProps> = ({
  open,
  onClose,
}) => {
  const router = useRouter();

  const { currentPage, pageList, dataId, pageOptions } = useProjectStore(
    useShallow((state) => ({
      currentPage: state.currentPage,
      pageList: state.pageList,
      dataId: state.dataId,
      pageOptions: state.pageOptions,
    })),
  );

  // Lấy các hàm từ settingsStore
  const {
    settings,
    activeTab,
    customPathValid,
    customPathError,
    isCheckingPath,
    titleValid,
    titleError,
    isSaving,
    setSettings,
    setActiveTab,
    setCustomPathValid,
    setCustomPathError,
    setIsCheckingPath,
    setTitleValid,
    setTitleError,
    setIsSaving,
    resetSettings,
  } = usePageSettingsStore();

  // Kiểm tra dữ liệu cần thiết
  if (!currentPage || !dataId || !pageList) return null;

  const { projectId, pageId } = dataId;

  const thumbnailUrl = currentPage.thumbnail
    ? currentPage.thumbnail.hash + currentPage.thumbnail.ext
    : null;

  const avatarUrl = currentPage.avatar
    ? currentPage.avatar.hash + currentPage.avatar.ext
    : null;

  // State tạm cho file
  const [tempFile, setTempFile] = useState<
    {
      file: File;
      type: "thumbnail" | "avatar";
    }[]
  >([]);

  // Effect để reset trạng thái khi mở dialog
  useEffect(() => {
    if (open) {
      setSettings(currentPage.config);
      setActiveTab("general");

      // Reset các trạng thái liên quan đến đường dẫn tùy chỉnh và tiêu đề
      setCustomPathValid(true);
      setCustomPathError("");
      setIsCheckingPath(false);
      setTitleValid(true);
      setTitleError("");
      setIsSaving(false);
    }
  }, [
    open,
    currentPage.config,
    setSettings,
    setActiveTab,
    setCustomPathValid,
    setCustomPathError,
    setIsCheckingPath,
    setTitleValid,
    setTitleError,
    setIsSaving,
  ]);

  // Hàm validate đường dẫn tùy chỉnh với debounce
  const validateCustomPath = useCallback(
    debounce(async (path: string) => {
      const trimmedPath = path.trim();

      // Nếu đường dẫn chưa thay đổi so với đường dẫn hiện tại, bỏ qua kiểm tra
      if (trimmedPath === currentPage.config.path) {
        setCustomPathValid(true);
        setCustomPathError("");
        setIsCheckingPath(false);
        return;
      }

      if (!isValidKeywordPath(trimmedPath)) {
        setCustomPathValid(false);
        setCustomPathError(
          "Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Không sử dụng các từ khóa đặt biệt như robots.txt, sitemap.xml, image.png, video.mp4, music.mp3, file.exe, cmd.bat, run.js, v.v.",
        );
        setIsCheckingPath(false);
        return;
      }

      if (!isValidCustomPath(trimmedPath)) {
        setCustomPathValid(false);
        setCustomPathError(
          "Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Chỉ sử dụng chữ cái, số, dấu gạch ngang (-), dấu gạch dưới (_), dấu chấm (.), và dấu gạch chéo (/) không nằm đầu.",
        );
        setIsCheckingPath(false);
        return;
      }

      setIsCheckingPath(true);
      try {
        // Kiểm tra xem đường dẫn đã tồn tại chưa
        const exists = pageOptions.find((page) => page.path === trimmedPath);
        if (exists && currentPage.config.path !== trimmedPath) {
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
    [
      projectId,
      currentPage.config.path,
      pageOptions,
      setCustomPathValid,
      setCustomPathError,
      setIsCheckingPath,
    ],
  );

  // Gọi hàm validateCustomPath khi settings.path thay đổi
  useEffect(() => {
    if (!open) {
      validateCustomPath.cancel();
      return;
    }

    validateCustomPath(settings.path.trim());
    // Hủy debounce khi component unmount
    return () => {
      validateCustomPath.cancel();
    };
  }, [settings.path, validateCustomPath, open]);

  // Hàm validate tiêu đề trang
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
  }, [settings.title, setTitleValid, setTitleError]);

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
      await saveThumbnailAndConfigAction({
        indexId: currentPage.id,
        pageId,
        projectId,
        settings,
        fileList: tempFile,
      });

      router.refresh();
      onClose();
      resetSettings(); // Reset settings sau khi đóng dialog
    } catch (error) {
      console.error("Error saving page config:", error);
      alert("Lưu không thành công, vui lòng thử lại sau.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    onClose();
    resetSettings(); // Reset settings khi hủy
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
          <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-3xl p-6 relative flex flex-col h-[80vh] overflow-y-auto">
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
              {activeTab === "general" && (
                <GeneralSettings
                  settings={settings}
                  setSettings={setSettings}
                  customPathValid={customPathValid}
                  customPathError={customPathError}
                  isCheckingPath={isCheckingPath}
                  titleValid={titleValid}
                  titleError={titleError}
                  setTempFile={setTempFile}
                  thumbnailUrl={thumbnailUrl}
                  avatarUrl={avatarUrl}
                />
              )}

              {activeTab === "advanced" && (
                <AdvancedSettings
                  settings={settings}
                  setSettings={setSettings}
                />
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
