import React, {
  useState,
  useEffect,
  useRef,
  ChangeEvent,
  useMemo,
} from "react";
import { FiFile, FiMoreVertical } from "react-icons/fi";
import { Page } from "@/types/page";
import filter from "lodash/filter";
import { useRouter } from "next/navigation";
import {
  createPageAction,
  deletePageAction,
  duplicatePageAction,
} from "@/actions/pageActions";
import { deleteAndGetNextItem } from "@/utils/commonUltils";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import SearchInput from "@/ui/Shared/SearchInput";
import { usePageStore } from "@/stores/usePageStore";
import ConfirmLeavePage from "@/ui/Editor/Modal/ConfirmLeavePage";
import { FaCopy, FaTrash } from "react-icons/fa";
import { useMessageStore } from "@/stores/useMessageStore";
import { useUserContext } from "@/contexts/UserContext";
import { decryptHook } from "@/utils/clientEncryption";
import { sendGTMEvent } from "@next/third-parties/google";
import { convertPageOptions } from "@/utils/projectUltils";
import { strings } from "@/ui/Home/Projects/strings";
import { Template } from "@/types/template";

function PageList() {
  const router = useRouter();
  const {
    plan: { features },
    publicKey,
    templates = [],
  } = useUserContext();

  const { data } = useProjectContext();

  const decryptedData = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const { pageList = [], defaultPage, dataId } = decryptedData;

  const setEdited = usePageStore((state) => state.setEdited);
  const isEdited = usePageStore((state) => state.edited);

  const setPageListOptions = usePageStore((state) => state.setPageListOptions);

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );

  const config = usePageStore((state) => state.config);

  const [pages, setPages] = useState<Page[]>(pageList);

  useEffect(() => {
    if (pageList !== pages) {
      setPageListOptions(convertPageOptions(pages));
      pages.forEach((p) => {
        router.prefetch(`/projects/${projectId}/${p.documentId}/edit`);
      });
    }
  }, [pages]);

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [pageToDelete, setPageToDelete] = useState<Page | null>(null);
  const [openActionMenuPageId, setOpenActionMenuPageId] = useState<
    string | null
  >(null);
  const [actionMenuPosition, setActionMenuPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const [openNewPageDialog, setOpenNewPageDialog] = useState<boolean>(false);
  const [newPageName, setNewPageName] = useState<string>("");
  const [pageToDuplicate, setPageToDuplicate] = useState<Page | null>(null);

  // Thêm state mới cho hộp thoại xác nhận chuyển trang
  const [openNavConfirm, setOpenNavConfirm] = useState<boolean>(false);
  const [targetPageId, setTargetPageId] = useState<string | null>(null);

  const setMessage = useMessageStore((state) => state.setMessage);

  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Simple reference equality check; adjust if deep comparison is needed
    if (pageList && pageList !== pages) {
      setPages(pageList);
    }
  }, [pageList]);

  const { projectId, pageId } = dataId;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setOpenActionMenuPageId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const isLimitReached = pages.length >= features.pages;

  const addPage = () => {
    setNewPageName("Trang mới");
    setOpenNewPageDialog(true);
    sendGTMEvent({
      event: "btnCreateNewPage",
      value: `clicked_open_create_new_page`,
    });
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleConfirmDeleteContinue = () => {
    setEdited(false);
    setOpenNavConfirm(false);
    setOpenDialog(true);
    sendGTMEvent({
      event: "btnDeletePage",
      value: `clicked_open_delete_page`,
    });
  };

  const handleDeleteClick = (page: Page) => {
    setPageToDelete(page);

    if (isEdited) {
      setTargetPageId(page.documentId);
      setOpenNavConfirm(true);
      return;
    } else {
      setOpenDialog(true);
      sendGTMEvent({
        event: "btnDeletePage",
        value: `clicked_open_delete_page`,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (pageToDelete === null) return;

    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang xóa trang...",
    });
    if (pageToDelete) {
      try {
        sendGTMEvent({
          event: "btnDeletePage",
          value: `clicked_delete_page_success`,
        });

        await deletePageAction({ projectId, pageId: pageToDelete.documentId });
        setPages(
          pages.filter((page) => page.documentId !== pageToDelete.documentId),
        );

        const { nextId } = deleteAndGetNextItem(pages, pageToDelete.documentId);
        // Sử dụng router.replace thay vì router.push để tránh thêm vào history
        router.replace(`/projects/${projectId}/${nextId}/edit`);
        setPageToDelete(null);
        setOpenDialog(false);

        setMessage({
          shownBackdrop: false,
          severity: "success",
          shown: true,
          message: "Đã xóa trang thành công!",
        });
      } catch {
        setMessage({
          shownBackdrop: false,
          severity: "error",
          shown: true,
          message:
            "Có lỗi xảy ra, không thể xóa trang ngay bây giờ. Vui lòng thử lại sau!",
        });
      }
    }
  };

  const handleCancelDelete = () => {
    setPageToDelete(null);
    setOpenDialog(false);
    sendGTMEvent({
      event: "btnDeletePage",
      value: `clicked_close_delete_page`,
    });
  };

  const handleDuplicatePage = (page: Page) => {
    if (isLimitReached) {
      setMessage({
        shown: true,
        message:
          "Bạn đã đạt đến giới hạn số lượng trang. Vui lòng nâng cấp lên gói cao hơn để tiếp tục.",
        severity: "warning",
      });
      sendGTMEvent({
        event: "btnDuplicatePage",
        value: `clicked_open_duplicate_page_when_reach_maximum`,
      });
      return;
    }
    sendGTMEvent({
      event: "btnDuplicatePage",
      value: `clicked_open_duplicate_page`,
    });
    setPageToDuplicate(page);
    setNewPageName("Bản sao của " + page.config.title);
    setOpenNewPageDialog(true);
  };

  const handleConfirmNewPage = async () => {
    if (newPageName.trim() === "") {
      setMessage({
        shown: true,
        message: "Vui lòng nhập tên trang.",
        severity: "error",
      });
      return;
    }

    if (isLimitReached) {
      setMessage({
        shown: true,
        message:
          "Bạn đã đạt đến giới hạn số lượng trang. Vui lòng nâng cấp lên gói cao hơn để tiếp tục.",
        severity: "warning",
      });
      sendGTMEvent({
        event: "btnDuplicatePage",
        value: `clicked_confirm_duplicate_page_when_reach_maximum`,
      });
      return;
    }

    if (pageToDuplicate) {
      setMessage({
        shownBackdrop: true,
        backDropMessage: "Đang tạo bản sao...",
      });

      try {
        sendGTMEvent({
          event: "btnDuplicatePage",
          value: `clicked_confirm_duplicate_page_success`,
        });
        const newPageEncoded = await duplicatePageAction({
          title: newPageName,
          projectId,
          pageId: pageToDuplicate.documentId,
        });

        const newPage = JSON.parse(
          decryptHook(newPageEncoded, "duplicate_page"),
        ) as Page;
        setPages([newPage, ...pages]);

        setPageToDuplicate(null);
        setMessage({
          shownBackdrop: false,
          severity: "success",
          shown: true,
          message: "Đã nhân bản trang thành công!",
        });
      } catch {
        setMessage({
          shownBackdrop: false,
          severity: "error",
          shown: true,
          message:
            "Đã xảy ra lỗi, không thể tạo bản sao ngay bây giờ. Vui lòng thử lại sau!",
        });
      }
    } else {
      setMessage({
        shownBackdrop: true,
        backDropMessage: "Đang tạo trang mới...",
      });
      try {
        const newPageEncoded = await createPageAction({
          projectId,
          title: newPageName,
          templateId: selectedTemplate?.id || null,
        });
        const newPage = JSON.parse(
          decryptHook(newPageEncoded, "new_page_created"),
        ) as Page;
        setPages([newPage, ...pages]);

        setMessage({
          shownBackdrop: false,
          severity: "success",
          shown: true,
          message: "Đã tạo trang mới thành công!",
        });
      } catch {
        setMessage({
          shownBackdrop: false,
          severity: "error",
          shown: true,
          message:
            "Đã xảy ra lỗi, không thể tạo trang mới ngay bây giờ. Vui lòng thử lại sau!",
        });
      }
    }
    setNewPageName("");
    setOpenNewPageDialog(false);
  };

  // Filter pages based on search term
  const filteredPages = useMemo(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    return filter(
      pages,
      (page) =>
        page.config.title.toLowerCase().includes(lowerSearchTerm) ||
        (page.config.keywords ?? "").toLowerCase().includes(lowerSearchTerm),
    );
  }, [pages, searchTerm]);

  const isPageDefaultToDelete =
    defaultPage !== null
      ? openActionMenuPageId === defaultPage.documentId
      : false;

  // Hàm xử lý khi người dùng xác nhận chuyển trang
  const handleConfirmNavigation = () => {
    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang mở trang, vui lòng chờ trong giây lát...",
    });
    if (targetPageId) {
      setEdited(false); // Đặt lại isEdited
      setOpenNavConfirm(false);
      router.push(`/projects/${projectId}/${targetPageId}/edit`);
      setTargetPageId(null);
    }
  };

  return (
    <div className="flex flex-col h-full w-full transition-opacity duration-500 opacity-100">
      <SearchInput
        handleSearch={handleSearchChange}
        searchQuery={searchTerm}
        placeholder="Tìm kiếm trang..."
      />

      <div
        className="flex-grow overflow-y-auto space-y-2"
        style={{ height: "calc(100vh - 300px)" }}
      >
        <ul>
          <div className="flex-1 relative">
            {filteredPages.map((page) => (
              <li
                key={page.id}
                className={`mt-2 group flex items-center justify-between space-x-3 p-2 hover:bg-gray-300 rounded cursor-pointer relative ${
                  page.documentId === pageId ? "bg-gray-200" : ""
                }`}
                onClick={() => {
                  if (page.documentId === pageId) return;

                  if (isEdited) {
                    setTargetPageId(page.documentId);
                    setOpenNavConfirm(true);
                  } else {
                    setMessage({
                      shownBackdrop: true,
                      backDropMessage:
                        "Đang mở trang, vui lòng chờ trong giây lát...",
                    });
                    router.push(
                      `/projects/${projectId}/${page.documentId}/edit`,
                    );
                  }
                }}
              >
                <div className="flex items-center space-x-3">
                  <FiFile className="w-6 h-6 flex-shrink-0 text-gray-600 group-hover:text-gray-700" />

                  <span className="text-sm font-medium group-hover:text-gray-700 truncate max-w-[125px]">
                    {page.documentId === pageId
                      ? config.title
                      : page.config.title}
                  </span>
                </div>
                {/* Action Menu Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (openActionMenuPageId === page.documentId) {
                      setOpenActionMenuPageId(null);
                    } else {
                      setOpenActionMenuPageId(page.documentId);

                      // Get the position of the button
                      const buttonRect = (
                        e.currentTarget as HTMLElement
                      ).getBoundingClientRect();
                      setActionMenuPosition({
                        top: buttonRect.bottom + window.scrollY,
                        left: buttonRect.left + window.scrollX,
                      });
                    }
                  }}
                  className="text-gray-600 hover:text-gray-800 focus:outline-none"
                >
                  <FiMoreVertical className="w-5 h-5" />
                </button>
              </li>
            ))}
            {filteredPages.length === 0 && (
              <li className="text-center text-gray-500 mt-4">
                Không tìm thấy trang nào.
              </li>
            )}
          </div>
        </ul>
      </div>

      {/* Nút "Tạo trang mới" */}
      <button
        onClick={() => {
          if (isLimitReached) {
            setMessage({
              shown: true,
              message:
                "Bạn đã đạt đến giới hạn số lượng trang. Vui lòng nâng cấp lên gói cao hơn để tiếp tục.",
              severity: "warning",
            });
            return;
          }
          addPage();
        }}
        className={`mt-4 p-2 text-white rounded bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed`}
      >
        + Tạo trang mới
      </button>

      {/* Action Menu */}
      {openActionMenuPageId !== null && (
        <div
          ref={actionMenuRef}
          className="fixed z-50 w-32 bg-white border border-gray-300 rounded shadow-lg"
          style={{ top: actionMenuPosition.top, left: actionMenuPosition.left }}
        >
          <ul className="py-1">
            <li>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const page = pages.find(
                    (p) => p.documentId === openActionMenuPageId,
                  );
                  if (page) {
                    handleDuplicatePage(page);
                  }
                  setOpenActionMenuPageId(null);
                }}
                className="flex items-center px-4 py-2 text-sm text-gray-700 w-full text-left hover:bg-gray-100"
              >
                <FaCopy className="mr-2" /> Nhân bản
              </button>
            </li>
            <li>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const page = pages.find(
                    (p) => p.documentId === openActionMenuPageId,
                  );
                  if (page) {
                    handleDeleteClick(page);
                  }
                  setOpenActionMenuPageId(null);
                }}
                disabled={isPageDefaultToDelete}
                title={
                  isPageDefaultToDelete
                    ? "Bạn không thể xóa trang mặc định!"
                    : ""
                }
                className={`flex items-center px-4 py-2 text-sm text-red-700 w-full text-left
                  hover:bg-gray-100
                  disabled:opacity-50 disabled:cursor-not-allowed
                  disabled:hover:bg-transparent`}
              >
                <FaTrash className="mr-2" /> Xóa
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* Confirmation Dialog for Deletion */}
      {openDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">Xác nhận xóa</h2>
            <p className="mb-6">
              Bạn có chắc chắn muốn xóa &quot;{pageToDelete?.config.title}&quot;
              không? Hành động này không thể hoàn tác.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog for Creating or Duplicating a Page */}
      {openNewPageDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              {pageToDuplicate ? "Nhân bản trang" : "Tạo trang mới"}
            </h2>
            <div className="mb-4">
              <label
                htmlFor="pageName"
                className="block text-sm font-medium text-gray-700"
              >
                Tên trang
              </label>
              <input
                type="text"
                id="pageName"
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {!pageToDuplicate && (
              <>
                <div className="mb-4">
                  <label
                    htmlFor="template"
                    className="block text-sm font-medium mb-1"
                  >
                    {strings.template}
                  </label>
                  <div className="flex items-center">
                    <div className="relative w-full">
                      <select
                        className="h-10 w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 "
                        value={selectedTemplate?.id || ""}
                        onChange={(e) => {
                          const template = templates.find(
                            (t) => t.id === e.target.value,
                          );
                          setSelectedTemplate(template || null);
                        }}
                      >
                        <option value="">{strings.none}</option>
                        {templates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setOpenNewPageDialog(false);
                  setPageToDuplicate(null);
                  setNewPageName("");
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmNewPage}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                {pageToDuplicate ? "Nhân bản" : "Tạo"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại xác nhận chuyển trang */}
      {openNavConfirm && targetPageId && (
        <ConfirmLeavePage
          onConfirmLeavePage={
            pageToDelete !== null
              ? handleConfirmDeleteContinue
              : handleConfirmNavigation
          }
          onCancel={() => {
            setOpenNavConfirm(false);
          }}
        />
      )}
    </div>
  );
}

export default PageList;
