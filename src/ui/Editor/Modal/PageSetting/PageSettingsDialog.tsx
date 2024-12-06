import React, {
  useState,
  useEffect,
  useCallback,
  useReducer,
  useMemo,
} from "react";
import debounce from "lodash/debounce";
import { saveThumbnailAndConfigAction } from "@/actions/pageActions";
import { isValidCustomPath, isValidKeywordPath } from "@/utils/layoutUtils";

import GeneralSettings from "./GeneralSettings";
import AdvancedSettings from "./AdvancedSettings";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { PageSettings } from "@/types/settings";
import { DEFAULT_PAGE_CONFIG } from "@/utils/constant";
import { useUserContext } from "@/contexts/UserContext";
import { encryptData } from "@/utils/rsaClientUtils";
import { decryptHook } from "@/utils/clientEncryption";
import { sendGTMEvent } from "@next/third-parties/google";
import { usePageStore } from "@/stores/usePageStore";
import { getMediaClient, getThumbnailPage } from "@/actions/mediaActions";
import { MyMediaType } from "@/types/media";
import { useStorageStore } from "@/stores/useStorageStore";
import { PageOption } from "@/types/page";

// Định nghĩa các tab có thể chọn
type ActiveTab = "general" | "advanced";

// Định nghĩa kiểu trạng thái cho reducer
interface SettingsState {
  settings: PageSettings;
  activeTab: ActiveTab;
  customPathValid: boolean;
  customPathError: string;
  isCheckingPath: boolean;
  titleValid: boolean;
  titleError: string;
  isSaving: boolean;
}

// Định nghĩa các hành động cho reducer
type Action =
  | { type: "SET_SETTINGS"; payload: Partial<PageSettings> }
  | { type: "SET_ACTIVE_TAB"; payload: ActiveTab }
  | { type: "SET_CUSTOM_PATH_VALID"; payload: boolean }
  | { type: "SET_CUSTOM_PATH_ERROR"; payload: string }
  | { type: "SET_IS_CHECKING_PATH"; payload: boolean }
  | { type: "SET_TITLE_VALID"; payload: boolean }
  | { type: "SET_TITLE_ERROR"; payload: string }
  | { type: "SET_IS_SAVING"; payload: boolean }
  | { type: "RESET_SETTINGS"; payload: PageSettings };

const initialState: SettingsState = {
  settings: DEFAULT_PAGE_CONFIG,
  activeTab: "general",
  customPathValid: true,
  customPathError: "",
  isCheckingPath: false,
  titleValid: true,
  titleError: "",
  isSaving: false,
};

const reducer = (state: SettingsState, action: Action): SettingsState => {
  switch (action.type) {
    case "SET_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_CUSTOM_PATH_VALID":
      return { ...state, customPathValid: action.payload };
    case "SET_CUSTOM_PATH_ERROR":
      return { ...state, customPathError: action.payload };
    case "SET_IS_CHECKING_PATH":
      return { ...state, isCheckingPath: action.payload };
    case "SET_TITLE_VALID":
      return { ...state, titleValid: action.payload };
    case "SET_TITLE_ERROR":
      return { ...state, titleError: action.payload };
    case "SET_IS_SAVING":
      return { ...state, isSaving: action.payload };
    case "RESET_SETTINGS":
      return {
        ...initialState,
        settings: action.payload,
      };
    default:
      return state;
  }
};

interface PageSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

const PageSettingsDialog: React.FC<PageSettingsDialogProps> = ({
  open,
  onClose,
}) => {
  const { publicKey } = useUserContext();
  const { data } = useProjectContext();

  const {
    currentPage: { id: pageIndex },
    dataId,
  } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const { projectId, pageId } = dataId;
  const setMessage = useMessageStore((state) => state.setMessage);
  const setPageConfig = usePageStore((state) => state.setPageConfig);
  const config = usePageStore((state) => state.config);
  const pageOptions = usePageStore((state) => state.pageListOptions);
  const setPageListOptions = usePageStore((state) => state.setPageListOptions);
  const setProjectMediaStore = useStorageStore(
    (state) => state.setProjectMedia,
  );
  const setPageThumbnailUrl = usePageStore(
    (state) => state.setPageThumbnailUrl,
  );

  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    settings,
    activeTab,
    customPathValid,
    customPathError,
    isCheckingPath,
    titleValid,
    titleError,
    isSaving,
  } = state;

  // State tạm cho file
  const [tempFile, setTempFile] = useState<
    {
      file: File;
      type: "thumbnail" | "avatar";
    }[]
  >([]);

  // Effect để reset trạng thái khi mở dialog hoặc currentPage thay đổi
  useEffect(() => {
    if (open) {
      dispatch({ type: "SET_SETTINGS", payload: config });
      dispatch({ type: "SET_ACTIVE_TAB", payload: "general" });

      // Reset các trạng thái liên quan đến đường dẫn tùy chỉnh và tiêu đề
      dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: true });
      dispatch({ type: "SET_CUSTOM_PATH_ERROR", payload: "" });
      dispatch({ type: "SET_IS_CHECKING_PATH", payload: false });
      dispatch({ type: "SET_TITLE_VALID", payload: true });
      dispatch({ type: "SET_TITLE_ERROR", payload: "" });
      dispatch({ type: "SET_IS_SAVING", payload: false });
    }
  }, [open, config]);

  // Hàm validate đường dẫn tùy chỉnh với debounce
  const validateCustomPath = useCallback(
    debounce(async (path: string) => {
      const trimmedPath = path.trim();

      // Nếu đường dẫn chưa thay đổi so với đường dẫn hiện tại, bỏ qua kiểm tra
      if (trimmedPath === config.path) {
        dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: true });
        dispatch({ type: "SET_CUSTOM_PATH_ERROR", payload: "" });
        dispatch({ type: "SET_IS_CHECKING_PATH", payload: false });
        return;
      }

      if (!isValidKeywordPath(trimmedPath)) {
        dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: false });
        dispatch({
          type: "SET_CUSTOM_PATH_ERROR",
          payload:
            "Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Không sử dụng các từ khóa đặt biệt như robots.txt, sitemap.xml, image.png, video.mp4, music.mp3, file.exe, cmd.bat, run.js, v.v.",
        });
        dispatch({ type: "SET_IS_CHECKING_PATH", payload: false });
        return;
      }

      if (!isValidCustomPath(trimmedPath)) {
        dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: false });
        dispatch({
          type: "SET_CUSTOM_PATH_ERROR",
          payload:
            "Vui lòng nhập một đường dẫn tùy chỉnh hợp lệ. Chỉ sử dụng chữ cái, số, dấu gạch ngang (-), dấu gạch dưới (_), dấu chấm (.), và dấu gạch chéo (/) không nằm đầu.",
        });
        dispatch({ type: "SET_IS_CHECKING_PATH", payload: false });
        return;
      }

      dispatch({ type: "SET_IS_CHECKING_PATH", payload: true });
      try {
        // Kiểm tra xem đường dẫn đã tồn tại chưa
        const exists = pageOptions.find((page) => page.path === trimmedPath);
        if (exists && config.path !== trimmedPath) {
          dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: false });
          dispatch({
            type: "SET_CUSTOM_PATH_ERROR",
            payload: "Đường dẫn đã tồn tại, vui lòng nhập một đường dẫn khác.",
          });
        } else {
          dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: true });
          dispatch({ type: "SET_CUSTOM_PATH_ERROR", payload: "" });
        }
      } catch {
        dispatch({ type: "SET_CUSTOM_PATH_VALID", payload: false });
        dispatch({
          type: "SET_CUSTOM_PATH_ERROR",
          payload: "Lỗi kiểm tra đường dẫn. Vui lòng thử lại sau.",
        });
      } finally {
        dispatch({ type: "SET_IS_CHECKING_PATH", payload: false });
      }
    }, 500),
    [
      config.path,
      pageOptions,
      projectId, // Dường như projectId không được sử dụng, có thể loại bỏ nếu không cần
    ],
  );

  // Gọi hàm validateCustomPath khi settings.path thay đổi
  useEffect(() => {
    if (!open) {
      validateCustomPath.cancel();
      return;
    }

    validateCustomPath(settings.path.trim());

    // Hủy debounce khi component unmount hoặc khi open thay đổi
    return () => {
      validateCustomPath.cancel();
    };
  }, [settings.path, validateCustomPath, open]);

  // Hàm validate tiêu đề trang
  const validateTitle = useCallback(() => {
    const trimmedTitle = settings.title.trim();
    if (trimmedTitle === "") {
      dispatch({ type: "SET_TITLE_VALID", payload: false });
      dispatch({
        type: "SET_TITLE_ERROR",
        payload: "Tiêu đề trang không được để trống.",
      });
      return false;
    } else {
      dispatch({ type: "SET_TITLE_VALID", payload: true });
      dispatch({ type: "SET_TITLE_ERROR", payload: "" });
      return true;
    }
  }, [settings.title]);

  // Gọi hàm validateTitle khi settings.title thay đổi
  useEffect(() => {
    if (!open) return;

    validateTitle();
  }, [settings.title, validateTitle, open]);

  const handleSaveConfig = async () => {
    // Kiểm tra đường dẫn tùy chỉnh và tiêu đề trước khi lưu
    const isTitleOkay = validateTitle();
    if (!customPathValid || !isTitleOkay) {
      // Không hiển thị alert nếu đã có thông báo lỗi ở giao diện
      return;
    }

    if (isCheckingPath) {
      setMessage({
        shown: true,
        shownBackdrop: false,
        message: "Vui lòng đợi kết quả kiểm tra đường dẫn.",
        severity: "warning",
      });
      return;
    }

    if (!customPathValid) {
      setMessage({
        shown: true,
        shownBackdrop: false,
        message: "Vui lòng nhập một đường dẫn hợp lệ.",
        severity: "warning",
      });
      return;
    }

    dispatch({ type: "SET_IS_SAVING", payload: true });

    try {
      setMessage({
        shownBackdrop: true,
        backDropMessage: "Đang lưu thông tin...",
      });

      sendGTMEvent({
        event: "editPage",
        value: `clicked_save_page_success`,
      });

      const data = encryptData(publicKey, settings);
      await saveThumbnailAndConfigAction({
        indexId: pageIndex,
        pageId,
        projectId,
        data,
        fileList: tempFile,
      });

      onClose();
      dispatch({ type: "RESET_SETTINGS", payload: settings });
      setMessage({
        shown: true,
        shownBackdrop: false,
        message: "Đã lưu thông tin cài đặt trang thành công!",
        severity: "success",
      });

      // bat dong bo sync khong can doi.

      if (tempFile) {
        const mediaEncoded = await getMediaClient();
        const newMyMedia = JSON.parse(
          decryptHook(mediaEncoded, "my_media_client"),
        ) as MyMediaType;
        setProjectMediaStore(newMyMedia);

        const newUpdatedThumbnail = await getThumbnailPage(projectId, pageId);
        setPageThumbnailUrl(newUpdatedThumbnail);
      }

      // save in client.
      setPageConfig(settings);

      const oldPageOptions = pageOptions.filter((p) => p.id !== pageId);
      const currentPageOption = pageOptions.find((p) => p.id === pageId);
      if (currentPageOption) {
        const newPageOption = {
          ...currentPageOption,
          title: settings.title,
          keywords: settings.keywords,
          path: settings.path,
          description: settings.description,
        } as PageOption;
        oldPageOptions.push(newPageOption);
        setPageListOptions(oldPageOptions);
      }
    } catch (error) {
      console.error("Error saving page config:", error);
      setMessage({
        shown: true,
        shownBackdrop: false,
        message: "Lưu không thành công, vui lòng thử lại sau.",
        severity: "error",
      });
    } finally {
      dispatch({ type: "SET_IS_SAVING", payload: false });
    }
  };

  const handleCancel = () => {
    onClose();
    dispatch({ type: "RESET_SETTINGS", payload: DEFAULT_PAGE_CONFIG });
    sendGTMEvent({
      event: "editPage",
      value: `clicked_close_edit_page`,
    });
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
            <h2 className="text-2xl font-semibold mb-4">Cài Đặt Trang</h2>

            <div className="border-b border-gray-200 mb-4">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() =>
                    dispatch({ type: "SET_ACTIVE_TAB", payload: "general" })
                  }
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "general"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Chung
                </button>
                <button
                  onClick={() =>
                    dispatch({ type: "SET_ACTIVE_TAB", payload: "advanced" })
                  }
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
                  setSettings={(newSettings) =>
                    dispatch({ type: "SET_SETTINGS", payload: newSettings })
                  }
                  customPathValid={customPathValid}
                  customPathError={customPathError}
                  isCheckingPath={isCheckingPath}
                  titleValid={titleValid}
                  titleError={titleError}
                  setTempFile={setTempFile}
                />
              )}

              {activeTab === "advanced" && (
                <AdvancedSettings
                  settings={settings}
                  setSettings={(newSettings) =>
                    dispatch({ type: "SET_SETTINGS", payload: newSettings })
                  }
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
                onClick={handleSaveConfig}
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
