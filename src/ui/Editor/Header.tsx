import React, { FC, useCallback, useEffect, useMemo, useState } from "react";
import {
  FiSave,
  FiEye,
  FiSettings,
  FiEdit,
  FiArrowLeft,
  FiGlobe,
  FiFileText,
  FiSend,
} from "react-icons/fi";

import ProjectSettingsModal from "./Modal/ProjectSetting/ProjectSettingsModal";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { publishProjectAction } from "@/actions/projectActions";
import { publishPageAction } from "@/actions/pageActions";
import Tooltip from "@mui/material/Tooltip";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { useCommonState } from "@/stores/useCommonState";
import ConfirmLeavePage from "@/ui/Editor/Modal/ConfirmLeavePage";
import { usePageStore } from "@/stores/usePageStore";
import { useUserContext } from "@/contexts/UserContext";
import { decryptHook } from "@/utils/clientEncryption";
import { sendGTMEvent } from "@next/third-parties/google";
import StorageIconBar from "@/ui/Shared/StorageIconBar";
import { useShallow } from "zustand/react/shallow";
import { HiQuestionMarkCircle } from "react-icons/hi";
import { useTour } from "@reactour/tour";
import { editorSteps, publishPage, saveSteps } from "@/utils/guideSteps";

interface HeaderProps {
  showPreview: boolean;
  handlePreview: () => void;
  handleEdit: () => void;
  handleSave: () => void;
}

const Header: FC<HeaderProps> = ({
  showPreview,
  handlePreview,
  handleEdit,
  handleSave,
}) => {
  const router = useRouter();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { setIsOpen, setSteps, setCurrentStep } = useTour();

  const { publicKey } = useUserContext();
  const { data } = useProjectContext();
  const { dataId } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const setMessage = useMessageStore((state) => state.setMessage);
  const setShowPopup = useCommonState((state) => state.setShowPopup);
  const isShowPopup = useCommonState((state) => state.isShowPopup);
  const config = usePageStore((state) => state.config);

  const {
    setIsSaveDraft: setSaveDraftStore,
    isSaveDraft: isDraftPage,
    isPagePublished: isPublishedPage,
    setPagePublished: setPagePublishedStore,
    isWebPublished: isPublishedWeb,
    setWebPublished: setWebPublishedStore,
  } = usePageStore(
    useShallow((state) => ({
      setIsSaveDraft: state.setIsSaveDraft,
      isSaveDraft: state.isSaveDraft,
      isPagePublished: state.isPagePublished,
      setPagePublished: state.setPagePublished,
      isWebPublished: state.isWebPublished,
      setWebPublished: state.setWebPublished,
    })),
  );

  const setEdited = usePageStore((state) => state.setEdited);
  const isEdited = usePageStore((state) => state.edited);
  const [isShowConfirm, setShowConfirm] = useState(false); // Sử dụng đúng state

  const toggleSettings = () => {
    setIsSettingsOpen(!isSettingsOpen);
    setShowPopup(!isSettingsOpen);
    sendGTMEvent({
      event: "header_editor",
      value: `clicked_${isSettingsOpen ? "open" : "close"}_project_setting`,
    });
  };

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "s":
            handleSave();
            sendGTMEvent({
              event: "header_editor",
              value: `clicked_ctrl_s_to_save_page`,
            });
            event.preventDefault();
            break;
          default:
            break;
        }
      }
    },
    [handleSave, showPreview, isSettingsOpen],
  );

  useEffect(() => {
    if (showPreview || isSettingsOpen || isShowPopup) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown, showPreview, isSettingsOpen, isShowPopup]);

  const [isProcessing, setIsProcessing] = useState(false);

  const handleAction = async (
    action: "publish" | "unpublish",
    type: "web" | "page",
  ) => {
    if (isProcessing) return; // Ngăn chặn nhiều lần click liên tiếp
    setIsProcessing(true);
    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang thực hiện yêu cầu...",
      severity: "info",
    });
    try {
      if (type === "web") {
        await publishProjectAction(dataId.projectId, action === "publish");
        setMessage({
          shown: true,
          shownBackdrop: false,
          message:
            action === "publish" ? "Đã xuất bản web!" : "Đã hủy xuất bản web!",
          severity: "success",
        });
        sendGTMEvent({
          event: "header_editor",
          value: `clicked_${action}_web`,
        });
        setWebPublishedStore(action === "publish");
      } else if (type === "page") {
        await publishPageAction(
          dataId.pageId,
          dataId.projectId,
          action === "publish",
        );
        setMessage({
          shown: true,
          shownBackdrop: false,
          message:
            action === "publish"
              ? "Đã xuất bản trang mới nhất!"
              : "Đã hủy xuất bản trang!",
          severity: "success",
        });
        sendGTMEvent({
          event: "header_editor",
          value: `clicked_${action}_page`,
        });
        setPagePublishedStore(action === "publish");
      }
    } catch (error) {
      console.error("Error performing action:", error);
      setMessage({
        shown: true,
        shownBackdrop: false,
        message:
          "Không thể thực hiện yêu cầu của bạn vào lúc này. Vui lòng thử lại sau!",
        severity: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublishLatestVersion = async () => {
    if (isProcessing || !isDraftPage) return; // Chỉ thực hiện nếu đang xử lý và trang là nháp
    setIsProcessing(true);
    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang xuất bản...",
      severity: "info",
    });

    try {
      await publishPageAction(dataId.pageId, dataId.projectId, true); // Tham số 'true' để chỉ xuất bản
      setMessage({
        shown: true,
        shownBackdrop: false,
        message: "Đã xuất bản phiên bản mới nhất!",
        severity: "success",
      });

      setSaveDraftStore(false);
    } catch (error) {
      console.error("Error publishing latest version:", error);
      setMessage({
        shown: true,
        shownBackdrop: false,
        message:
          "Không thể thực hiện yêu cầu của bạn vào lúc này. Vui lòng thử lại sau!",
        severity: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Hàm xử lý cho nút "Xuất bản phiên bản mới nhất"
  const handlePublishButtonClick = async () => {
    if (isDraftPage) {
      sendGTMEvent({
        event: "header_editor",
        value: `clicked_publish_new_version_page`,
      });
      await handlePublishLatestVersion();
    }
  };

  // Hàm xử lý khi người dùng nhấp vào nút quay về
  const handleBackClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) => {
    if (isEdited) {
      e.preventDefault(); // Ngăn chặn chuyển hướng mặc định
      setShowConfirm(true); // Hiển thị hộp thoại xác nhận
    }
    // Nếu không có chỉnh sửa, cho phép chuyển hướng tự nhiên
  };

  // Hàm xử lý khi người dùng xác nhận muốn rời trang
  const handleConfirmLeavePage = () => {
    setEdited(false); // Đặt lại trạng thái chỉnh sửa
    setShowConfirm(false); // Đóng hộp thoại xác nhận
    router.refresh();
    router.push("/projects"); // Chuyển hướng đến danh sách web
  };

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedEditor");
    if (!tourCompleted) {
      if (setSteps) {
        setSteps(editorSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedEditor", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedDraftEditor");
    if (!tourCompleted && isEdited) {
      if (setSteps) {
        setSteps(saveSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedDraftEditor", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, isEdited]);

  useEffect(() => {
    const tourCompletedDraftEditor = localStorage.getItem(
      "tourCompletedDraftEditor",
    );
    if (!tourCompletedDraftEditor) return;

    const tourCompleted = localStorage.getItem(
      "tourCompletedPublishPageEditor",
    );
    if (!tourCompleted && !isEdited) {
      if (setSteps) {
        setSteps(publishPage);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedPublishPageEditor", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, isEdited]);

  return (
    <>
      <header className="flex justify-between items-center bg-gray-900 text-white px-3 py-2 relative">
        {/* Nút quay về trang chủ và tiêu đề */}
        <div className="flex items-center space-x-2">
          <Link
            href="/projects"
            prefetch
            className="cursor-pointer flex items-center space-x-2"
            onClick={handleBackClick} // Thêm trình xử lý sự kiện
          >
            <Tooltip title="Quay về danh sách web">
              <FiArrowLeft className="text-lg cursor-pointer" />
            </Tooltip>
          </Link>
          <Image
            src="/images/mini-logo.png"
            alt="Logo UYU"
            width={50}
            height={19}
            priority
          />
        </div>

        {/* Tên trang hiện tại không thay đổi màu */}
        <div className="flex-1 text-center px-3 truncate max-w-[50%]">
          <span className="text-md font-medium" title={config.title}>
            {config.title}
          </span>
        </div>

        {/* Các nút nằm bên phải */}
        <div className="flex items-center space-x-3">
          <div
            className={`flex items-center space-x-3 ${
              showPreview && "invisible"
            }`}
          >
            <StorageIconBar />

            {/* Hướng dẫn */}
            <Tooltip title="Hướng dẫn sử dụng" placement="bottom">
              <button
                onClick={() => {
                  if (setSteps) {
                    setSteps(editorSteps);
                  }
                  setCurrentStep(0);
                  setIsOpen(true);
                  // Lưu trạng thái vào localStorage nếu cần (tùy chọn)
                  // localStorage.setItem("tourCompletedHeader", "true");
                }}
                className={`w-7 h-7 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center`}
                aria-label="Hướng dẫn sử dụng"
              >
                <HiQuestionMarkCircle size={16} />
              </button>
            </Tooltip>

            {/* Cài đặt dự án */}
            <Tooltip title="Cài đặt web" placement="bottom">
              <button
                onClick={toggleSettings}
                className={`step-project-settings w-7 h-7 rounded ${
                  isSettingsOpen
                    ? "bg-blue-500 text-white"
                    : "bg-gray-700 text-white hover:bg-gray-600"
                } flex items-center justify-center`}
                aria-label="Cài đặt web"
              >
                <FiSettings size={16} />
              </button>
            </Tooltip>

            {/* Nút Xuất bản/Hủy xuất bản Web */}
            <Tooltip
              title={isPublishedWeb ? "Hủy xuất bản web" : "Xuất bản web"}
              placement="bottom"
            >
              <button
                onClick={() =>
                  handleAction(isPublishedWeb ? "unpublish" : "publish", "web")
                }
                className={`step-publish-web w-7 h-7 rounded flex items-center justify-center ${
                  isPublishedWeb
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-gray-700 text-white hover:bg-gray-600"
                } transition-colors duration-200`}
                aria-label={
                  isPublishedWeb ? "Hủy xuất bản web" : "Xuất bản web"
                }
                disabled={isProcessing} // Vô hiệu hóa khi đang xử lý
              >
                <FiGlobe size={16} />
              </button>
            </Tooltip>

            {/* Nút Xuất bản/Hủy xuất bản Trang */}
            {isPublishedWeb && (
              <>
                <Tooltip
                  title={
                    isPublishedPage ? "Hủy xuất bản trang" : "Xuất bản trang"
                  }
                  placement="bottom"
                >
                  <button
                    onClick={() =>
                      handleAction(
                        isPublishedPage ? "unpublish" : "publish",
                        "page",
                      )
                    }
                    className={`step-publishPage w-7 h-7 rounded flex items-center justify-center ${
                      isPublishedPage
                        ? "bg-blue-500 text-white hover:bg-blue-600"
                        : "bg-gray-700 text-white hover:bg-gray-600"
                    } transition-colors duration-200`}
                    aria-label={
                      isPublishedPage ? "Hủy xuất bản trang" : "Xuất bản trang"
                    }
                    disabled={isProcessing} // Vô hiệu hóa khi đang xử lý
                  >
                    <FiFileText size={16} />
                  </button>
                </Tooltip>

                {/* Nút "Xuất bản phiên bản mới nhất" */}
                <Tooltip
                  title={
                    !isPublishedPage
                      ? "Trang chưa được xuất bản!"
                      : isDraftPage
                        ? "Xuất bản mới nhất"
                        : "Trang đã ở bản mới nhất!"
                  }
                  placement="bottom"
                >
                  <span className="step-publishNewPage inline-block">
                    <button
                      onClick={handlePublishButtonClick}
                      className={`w-7 h-7 rounded flex items-center justify-center ${
                        isDraftPage && isPublishedPage
                          ? "bg-gray-700 text-white hover:bg-gray-600"
                          : "bg-gray-500 text-gray-300 cursor-not-allowed"
                      } transition-colors duration-200`}
                      aria-label={
                        !isPublishedPage
                          ? "Trang chưa được xuất bản!"
                          : isDraftPage
                            ? "Xuất bản mới nhất"
                            : "Trang đã ở bản mới nhất!"
                      }
                      disabled={
                        !isDraftPage || !isPublishedPage || isProcessing
                      } // Vô hiệu hóa nếu không phải là nháp hoặc đang xử lý
                    >
                      <FiSend size={16} />
                    </button>
                  </span>
                </Tooltip>
              </>
            )}

            {/* Nút Lưu */}
            <Tooltip title="Lưu (Ctrl/Cmd + S)" placement="bottom">
              <button
                onClick={() => {
                  handleSave();
                  sendGTMEvent({
                    event: "header_editor",
                    value: `clicked_btn_save`,
                  });
                }}
                className={`step-saveStepWhenChange step-save-page w-7 h-7 rounded flex items-center justify-center ${
                  isEdited
                    ? "bg-gray-700 text-white hover:bg-gray-600"
                    : "bg-gray-500 text-gray-300 cursor-not-allowed"
                } transition-colors duration-200`}
                aria-label="Lưu"
                disabled={isProcessing}
              >
                <FiSave size={16} />
              </button>
            </Tooltip>
          </div>

          {/* Nút Xem trước / Chỉnh sửa */}
          <div className="relative">
            {showPreview ? (
              <Tooltip title="Chỉnh sửa" placement="left">
                <button
                  onClick={() => {
                    handleEdit();
                    sendGTMEvent({
                      event: "header_editor",
                      value: `clicked_edit_page_mode`,
                    });
                  }}
                  className="w-7 h-7 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center transition-colors duration-200"
                  aria-label="Chỉnh sửa"
                >
                  <FiEdit size={16} />
                </button>
              </Tooltip>
            ) : (
              <Tooltip title="Xem trước" placement="bottom">
                <button
                  onClick={() => {
                    handlePreview();
                    sendGTMEvent({
                      event: "header_editor",
                      value: `clicked_preview_page_mode`,
                    });
                  }}
                  className="step-preview-page w-7 h-7 rounded bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center transition-colors duration-200"
                  aria-label="Xem trước"
                >
                  <FiEye size={16} />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </header>

      {/* Popup cài đặt dự án */}
      {isSettingsOpen && <ProjectSettingsModal onClose={toggleSettings} />}

      {/* Hộp thoại xác nhận rời trang */}
      {isShowConfirm && (
        <ConfirmLeavePage
          onConfirmLeavePage={handleConfirmLeavePage}
          onCancel={() => {
            setShowConfirm(false); // Sửa lại để sử dụng đúng state
          }}
        />
      )}
    </>
  );
};

export default Header;
