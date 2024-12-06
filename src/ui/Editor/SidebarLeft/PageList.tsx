import React, {
  useState,
  useEffect,
  useRef,
  ChangeEvent,
  useMemo,
  useCallback,
} from "react";
import { FiFile, FiMoreVertical } from "react-icons/fi";
import { Page } from "@/types/page";
import filter from "lodash/filter";
import { useRouter } from "next/navigation";
import {
  createPageAction,
  deletePageAction,
  duplicatePageAction,
  getPageListByProjectId,
} from "@/actions/pageActions";
import { deleteAndGetNextItem } from "@/utils/commonUltils";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import SearchInput from "@/ui/Shared/SearchInput";
import { usePageStore } from "@/stores/usePageStore";
import { FaCopy, FaTrash } from "react-icons/fa";
import { useMessageStore } from "@/stores/useMessageStore";
import { useUserContext } from "@/contexts/UserContext";
import { decryptHook } from "@/utils/clientEncryption";
import { strings } from "@/ui/Home/Projects/strings";
import { Template } from "@/types/template";
import Link from "next/link";
import { convertPageOptions } from "@/utils/projectUltils";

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

  const { defaultPage, dataId, pageList: defaultPageList } = decryptedData;

  const setEdited = usePageStore((state) => state.setEdited);
  const isEdited = usePageStore((state) => state.edited);
  const setPageListOptions = usePageStore((state) => state.setPageListOptions);

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );

  const config = usePageStore((state) => state.config);

  const { projectId, pageId } = dataId;

  const [pages, setPages] = useState<Page[]>(defaultPageList || []);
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

  // State để xử lý các hành động chờ xác nhận
  const [pendingAction, setPendingAction] = useState<{
    type: "navigate" | "delete" | "duplicate" | "create";
    payload?: any;
  } | null>(null);
  const [openConfirmDialog, setOpenConfirmDialog] = useState<boolean>(false);

  const setMessage = useMessageStore((state) => state.setMessage);

  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  // State để kiểm soát khi nào cần gọi fetchPages
  const [shouldFetchPages, setShouldFetchPages] = useState<boolean>(true);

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

  // Hàm để lấy danh sách trang từ API và giải mã dữ liệu
  const fetchPages = useCallback(async () => {
    try {
      const fetchedPages = await getPageListByProjectId(projectId);
      const decodeData = JSON.parse(
        decryptHook(fetchedPages, "pageList_action"),
      ) as Page[];
      setPages(decodeData);
      setPageListOptions(convertPageOptions(decodeData));
    } catch (error) {
      console.error("Lỗi khi lấy danh sách trang:", error);
      setMessage({
        shown: true,
        severity: "error",
        shownBackdrop: false,
        message: "Không thể lấy danh sách trang. Vui lòng thử lại sau!",
      });
    }
  }, [projectId, setPageListOptions, setMessage]);

  // Lấy danh sách trang khi component mount hoặc khi shouldFetchPages thay đổi
  useEffect(() => {
    if (shouldFetchPages) {
      fetchPages();
      setShouldFetchPages(false);
    }
  }, [fetchPages, shouldFetchPages]);

  const addPage = () => {
    if (isEdited) {
      setPendingAction({ type: "create" });
      setOpenConfirmDialog(true);
    } else {
      setNewPageName("Trang mới");
      setOpenNewPageDialog(true);
    }
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleConfirmDeleteContinue = () => {
    if (pendingAction?.type === "delete" && pendingAction.payload) {
      performDelete(pendingAction.payload);
      setPendingAction(null);
      setOpenConfirmDialog(false);
    }
  };

  const handleConfirmNavigation = () => {
    if (pendingAction?.type === "navigate" && pendingAction.payload) {
      const targetPageId = pendingAction.payload;
      setMessage({
        shownBackdrop: true,
        backDropMessage: "Đang mở trang, vui lòng chờ trong giây lát...",
      });
      setEdited(false); // Reset isEdited
      setOpenConfirmDialog(false);
      router.push(`/projects/${projectId}/${targetPageId}/edit`);
      setPendingAction(null);
    }
  };

  const handleConfirmDuplicate = () => {
    if (pendingAction?.type === "duplicate" && pendingAction.payload) {
      performDuplicate(pendingAction.payload);
      setPendingAction(null);
      setOpenConfirmDialog(false);
    }
  };

  const handleConfirmCreate = () => {
    if (pendingAction?.type === "create") {
      setEdited(false); // Reset isEdited
      setOpenConfirmDialog(false);
      setNewPageName("Trang mới");
      setOpenNewPageDialog(true);
      setPendingAction(null);
    }
  };

  const handleConfirmAction = () => {
    switch (pendingAction?.type) {
      case "delete":
        handleConfirmDeleteContinue();
        break;
      case "navigate":
        handleConfirmNavigation();
        break;
      case "duplicate":
        handleConfirmDuplicate();
        break;
      case "create":
        handleConfirmCreate();
        break;
      default:
        setOpenConfirmDialog(false);
        setPendingAction(null);
    }
  };

  const handleCancelAction = () => {
    setOpenConfirmDialog(false);
    setPendingAction(null);
  };

  const handleDeleteClick = (page: Page) => {
    if (isEdited) {
      setPendingAction({ type: "delete", payload: page });
      setOpenConfirmDialog(true);
    } else {
      setPageToDelete(page);
      setOpenDialog(true);
    }
  };

  const performDelete = async (page: Page) => {
    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang xóa trang...",
    });
    try {
      await deletePageAction({ projectId, pageId: page.documentId });

      await fetchPages(); // Cập nhật danh sách trang sau khi xóa

      const { nextId } = deleteAndGetNextItem(pages, page.documentId);
      // Sử dụng router.replace để tránh thêm vào history
      router.replace(`/projects/${projectId}/${nextId}/edit`);
      setPageToDelete(null);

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
  };

  const handleDuplicatePage = (page: Page) => {
    if (isEdited) {
      setPendingAction({ type: "duplicate", payload: page });
      setOpenConfirmDialog(true);
    } else {
      if (isLimitReached) {
        setMessage({
          shown: true,
          message:
            "Bạn đã đạt đến giới hạn số lượng trang. Vui lòng nâng cấp lên gói cao hơn để tiếp tục.",
          severity: "warning",
        });
        return;
      }
      setPageToDuplicate(page);
      setNewPageName("Bản sao của " + page.config.title);
      setOpenNewPageDialog(true);
    }
  };

  const performDuplicate = async (page: Page) => {
    if (isLimitReached) {
      setMessage({
        shown: true,
        message:
          "Bạn đã đạt đến giới hạn số lượng trang. Vui lòng nâng cấp lên gói cao hơn để tiếp tục.",
        severity: "warning",
      });
      return;
    }

    setMessage({
      shownBackdrop: true,
      backDropMessage: "Đang tạo bản sao...",
    });

    try {
      const response = await duplicatePageAction({
        title: newPageName,
        projectId,
        pageId: page.documentId,
      });

      // Giải mã phản hồi để lấy documentId của trang mới
      const decodePage = JSON.parse(
        decryptHook(response, "duplicate_page"),
      ) as Page;

      await fetchPages(); // Cập nhật danh sách trang sau khi nhân bản

      setPageToDuplicate(null);
      setMessage({
        shownBackdrop: false,
        severity: "success",
        shown: true,
        message: "Đã nhân bản trang thành công!",
      });

      // Chuyển hướng đến trang mới
      router.push(`/projects/${projectId}/${decodePage.documentId}/edit`);

      // Đánh dấu rằng cần phải fetchPages lại (nếu cần thiết)
      // setShouldFetchPages(true); // Không cần thiết vì fetchPages đã được gọi
    } catch {
      setMessage({
        shownBackdrop: false,
        severity: "error",
        shown: true,
        message:
          "Đã xảy ra lỗi, không thể tạo bản sao ngay bây giờ. Vui lòng thử lại sau!",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (pageToDelete === null) return;

    await performDelete(pageToDelete);
    setPageToDelete(null);
    setOpenDialog(false); // Đóng hộp thoại xác nhận sau khi xóa thành công
  };

  const handleCancelDelete = () => {
    setPageToDelete(null);
    setOpenDialog(false);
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
      return;
    }

    if (pageToDuplicate) {
      await performDuplicate(pageToDuplicate);
    } else {
      setMessage({
        shownBackdrop: true,
        backDropMessage: "Đang tạo trang mới...",
      });
      try {
        const response = await createPageAction({
          projectId,
          title: newPageName,
          templateId: selectedTemplate?.id || null,
        });

        // Giải mã phản hồi để lấy documentId của trang mới
        const decodePage = JSON.parse(
          decryptHook(response, "new_page_created"),
        ) as Page;

        await fetchPages(); // Cập nhật danh sách trang sau khi tạo mới

        setMessage({
          shownBackdrop: false,
          severity: "success",
          shown: true,
          message: "Đã tạo trang mới thành công!",
        });

        // Chuyển hướng đến trang mới
        router.push(`/projects/${projectId}/${decodePage.documentId}/edit`);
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

  // Lọc các trang dựa trên từ khóa tìm kiếm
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
              <Link
                key={page.id}
                prefetch={true}
                href={`/projects/${projectId}/${page.documentId}/edit`}
                onClick={(e) => {
                  if (page.documentId === pageId) {
                    e.preventDefault();
                    return;
                  }

                  if (isEdited) {
                    e.preventDefault();
                    setPendingAction({
                      type: "navigate",
                      payload: page.documentId,
                    });
                    setOpenConfirmDialog(true);
                  } else {
                    setMessage({
                      shownBackdrop: true,
                      backDropMessage:
                        "Đang mở trang, vui lòng chờ trong giây lát...",
                    });
                  }
                }}
              >
                <li
                  key={page.id}
                  className={`mt-2 group flex items-center justify-between space-x-3 p-2 hover:bg-gray-300 rounded cursor-pointer relative ${
                    page.documentId === pageId ? "bg-gray-200" : ""
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <FiFile className="w-6 h-6 flex-shrink-0 text-gray-600 group-hover:text-gray-700" />

                    <span className="text-sm font-medium group-hover:text-gray-700 truncate max-w-[125px]">
                      {page.documentId === pageId
                        ? config.title
                        : page.config.title}
                    </span>
                  </div>

                  {/* Nút Menu Hành Động */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();

                      if (openActionMenuPageId === page.documentId) {
                        setOpenActionMenuPageId(null);
                      } else {
                        setOpenActionMenuPageId(page.documentId);

                        // Lấy vị trí của nút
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
              </Link>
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
        onClick={addPage}
        className={`mt-4 p-2 text-white rounded bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed`}
      >
        + Tạo trang mới
      </button>

      {/* Menu Hành Động */}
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

      {/* Hộp thoại xác nhận các hành động chờ */}
      {openConfirmDialog && pendingAction && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              {pendingAction.type === "delete"
                ? "Xác nhận xóa"
                : pendingAction.type === "navigate"
                  ? "Xác nhận chuyển trang"
                  : pendingAction.type === "duplicate"
                    ? "Xác nhận nhân bản"
                    : pendingAction.type === "create"
                      ? "Xác nhận tạo trang mới"
                      : "Xác nhận"}
            </h2>
            <p className="mb-6">
              {pendingAction.type === "delete" && pageToDelete
                ? `Bạn có chắc chắn muốn xóa "${pageToDelete.config.title}" không? Hành động này không thể hoàn tác.`
                : pendingAction.type === "navigate"
                  ? "Bạn đang có thay đổi chưa lưu. Bạn có chắc chắn muốn chuyển trang không?"
                  : pendingAction.type === "duplicate"
                    ? "Bạn đang có thay đổi chưa lưu. Bạn có chắc chắn muốn nhân bản trang không?"
                    : pendingAction.type === "create"
                      ? "Bạn đang có thay đổi chưa lưu. Bạn có chắc chắn muốn tạo trang mới không?"
                      : ""}
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCancelAction}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-4 py-2 ${
                  pendingAction.type === "delete"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-blue-500 hover:bg-blue-600"
                } text-white rounded`}
              >
                {pendingAction.type === "delete"
                  ? "Xóa"
                  : pendingAction.type === "navigate"
                    ? "Chuyển trang"
                    : pendingAction.type === "duplicate"
                      ? "Nhân bản"
                      : pendingAction.type === "create"
                        ? "Tạo"
                        : "Đồng ý"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại xác nhận xóa (nếu không ở chế độ chỉnh sửa) */}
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

      {/* Hộp thoại tạo hoặc nhân bản trang */}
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
    </div>
  );
}

export default PageList;
