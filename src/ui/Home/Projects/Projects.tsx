"use client";

import { useState, useRef, useEffect } from "react";
import {
  FaThList,
  FaTh,
  FaPlus,
  FaSearch,
  FaChevronDown,
  FaCheck,
} from "react-icons/fa";
import ActionMenu from "./ActionMenu";
import NewProjectModal from "./NewProjectModal";
import EditProjectModal from "./EditProjectModal";
import { ListProject } from "@/types/project";
import Image from "next/image";
import { deleteProjectAction } from "@/actions/projectActions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import _isEmpty from "lodash/isEmpty";
import useLocalStorage from "@/hooks/useLocalStorage";
import { useUserContext } from "@/contexts/UserContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { sendGTMEvent } from "@next/third-parties/google"; // Import custom hook

interface ProjectsProps {
  data: ListProject[];
}

type ViewMode = "grid" | "list";
type SortType = "name" | "createdAt" | "updatedAt";
type FilterType = "all" | "published" | "unpublished";

export default function ProjectsPage({ data: projects }: ProjectsProps) {
  // Sử dụng custom hook để quản lý viewMode, sortBy, và filterBy
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>("viewMode", "grid");
  const [sortBy, setSortBy] = useLocalStorage<SortType>("sortBy", "name");
  const [filterBy, setFilterBy] = useLocalStorage<FilterType>(
    "filterBy",
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<{
    isOpen: boolean;
    projectId: string | null;
  }>({ isOpen: false, projectId: null });
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);

  // Thêm state để quản lý EditProjectModal
  const [isEditModalOpen, setIsEditModalOpen] = useState<{
    isOpen: boolean;
    project: ListProject | null;
  }>({ isOpen: false, project: null });

  // Refs cho menu lọc và sắp xếp
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);

  const {
    plan: { features },
    isMaxStorage,
  } = useUserContext();

  const setMessage = useMessageStore((state) => state.setMessage);

  const defaultThumb = "/images/thumbnail-default.png";
  const router = useRouter();

  useEffect(() => {
    filteredProjects.forEach((project) => {
      router.prefetch(
        `/projects/${project.documentId}/${project.default_page?.documentId}/edit`,
      );
    });
    router.prefetch("/upgrades");
    router.prefetch("/history");
    router.prefetch("/payment");
    router.prefetch("/account");
  }, []);

  const handleClickOutside = (event: MouseEvent) => {
    if (
      filterMenuRef.current &&
      !filterMenuRef.current.contains(event.target as Node)
    ) {
      setIsFilterMenuOpen(false);
    }
    if (
      sortMenuRef.current &&
      !sortMenuRef.current.contains(event.target as Node)
    ) {
      setIsSortMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleDelete = (projectId: string) => {
    setIsDeleteModalOpen({ isOpen: true, projectId });
  };

  const handleEdit = (project: ListProject) => {
    setIsEditModalOpen({ isOpen: true, project });
  };

  const confirmDelete = async () => {
    if (isDeleteModalOpen.projectId) {
      try {
        await deleteProjectAction(isDeleteModalOpen.projectId);
        setIsDeleteModalOpen({ isOpen: false, projectId: null });
        sendGTMEvent({
          event: "btnDeleteProjectWeb",
          value: `clicked_delete_project_${isDeleteModalOpen.projectId}`,
        });
        router.refresh();
      } catch (error) {
        console.error("Error deleting project:", error);
        // Bạn có thể thêm thông báo lỗi tại đây
      }
    }
  };

  // Hàm lọc dữ liệu theo trạng thái
  const filterProjects = (projects: ListProject[]) => {
    return projects.filter((project) => {
      if (filterBy === "published") {
        return project.is_published;
      } else if (filterBy === "unpublished") {
        return !project.is_published;
      } else {
        return true; // "all"
      }
    });
  };

  const filteredProjects = filterProjects(projects)
    .filter((project) =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }

      // Chuyển đổi giá trị thành đối tượng Date
      const dateA = new Date(a[sortBy] || 0); // Nếu giá trị null hoặc undefined thì đặt là 0
      const dateB = new Date(b[sortBy] || 0);

      // Kiểm tra tính hợp lệ của ngày
      if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
        return 0;
      }

      return dateB.getTime() - dateA.getTime(); // Sắp xếp theo thời gian giảm dần
    });

  const handleCreateNewWeb = () => {
    if (projects.length >= features.maxWebsites) {
      setMessage({
        shown: true,
        message: `Bạn đã đạt đến giới hạn tạo ${features.maxWebsites} website trong gói hiện tại. Vui lòng nâng cấp lên gói cao hơn để tiếp tục sử dụng!`,
        severity: "warning",
        duration: 8000,
      });
      return;
    }

    if (isMaxStorage) {
      setMessage({
        shown: true,
        message: `Bạn đã đạt đến giới hạn lưu trữ trong gói hiện tại. Vui lòng nâng cấp lên gói cao hơn để tiếp tục sử dụng!`,
        severity: "warning",
        duration: 8000,
      });
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Main Content */}
      <main className="flex-1 bg-gray-200 p-6 pl-32 pr-32 pb-32">
        {/* Header với tiêu đề và nút tạo mới */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-extrabold text-gray-800">Trang web</h2>
          {filteredProjects.length > 0 && (
            <button
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              onClick={handleCreateNewWeb}
            >
              <FaPlus className="mr-2" />
              Tạo trang web mới
            </button>
          )}
        </div>

        {/* Container trắng bọc phần tìm kiếm, lọc, sắp xếp và chuyển đổi chế độ xem */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Thanh công cụ */}
          <div className="flex justify-between items-center mb-4">
            {/* Thanh tìm kiếm */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Tìm kiếm trang web..."
                className="w-full h-10 pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
            </div>

            {/* Nút Lọc và Sắp xếp */}
            <div className="flex items-center space-x-2 ml-4">
              {/* Lọc */}
              <div className="relative" ref={filterMenuRef}>
                <button
                  className="flex items-center h-10 px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  onClick={() => {
                    setIsFilterMenuOpen(!isFilterMenuOpen);
                    sendGTMEvent({
                      event: "btnFilterMenu",
                      value: `clicked_project_filter`,
                    });
                  }}
                >
                  Lọc
                  <FaChevronDown className="ml-2" />
                </button>
                {isFilterMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-300 rounded-md shadow-lg z-20">
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        filterBy === "unpublished" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setFilterBy("unpublished");
                        setIsFilterMenuOpen(false);
                      }}
                    >
                      Chưa xuất bản
                      {filterBy === "unpublished" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        filterBy === "published" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setFilterBy("published");
                        setIsFilterMenuOpen(false);
                      }}
                    >
                      Đã xuất bản
                      {filterBy === "published" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        filterBy === "all" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setFilterBy("all");
                        setIsFilterMenuOpen(false);
                      }}
                    >
                      Tất cả
                      {filterBy === "all" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Sắp xếp */}
              <div className="relative" ref={sortMenuRef}>
                <button
                  className="flex items-center h-10 px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  onClick={() => {
                    setIsSortMenuOpen(!isSortMenuOpen);
                    sendGTMEvent({
                      event: "btnSortMenu",
                      value: `clicked_project_sort`,
                    });
                  }}
                >
                  Sắp xếp
                  <FaChevronDown className="ml-2" />
                </button>
                {isSortMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-300 rounded-md shadow-lg z-20">
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        sortBy === "name" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setSortBy("name");
                        setIsSortMenuOpen(false);
                      }}
                    >
                      Sắp xếp theo Tên
                      {sortBy === "name" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        sortBy === "createdAt" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setSortBy("createdAt");
                        setIsSortMenuOpen(false);
                      }}
                    >
                      Sắp xếp theo Ngày tạo
                      {sortBy === "createdAt" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                    <button
                      className={`flex justify-between items-center w-full text-left px-4 py-2 hover:bg-gray-100 ${
                        sortBy === "updatedAt" ? "bg-blue-100" : ""
                      }`}
                      onClick={() => {
                        setSortBy("updatedAt");
                        setIsSortMenuOpen(false);
                      }}
                    >
                      Sắp xếp theo Ngày cập nhật
                      {sortBy === "updatedAt" && (
                        <FaCheck className="text-blue-600" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Chuyển đổi giữa chế độ danh sách và lưới */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`w-10 h-10 flex justify-center items-center rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                    viewMode === "grid"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                  aria-label="Chế độ xem lưới"
                >
                  <FaTh />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`w-10 h-10 flex justify-center items-center rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                    viewMode === "list"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700"
                  }`}
                  aria-label="Chế độ xem danh sách"
                >
                  <FaThList />
                </button>
              </div>
            </div>
          </div>

          {/* Đường ngăn cách */}
          <hr className="mb-6 border-gray-300" />

          {/* Kiểm tra xem có dự án nào sau khi lọc hay không */}
          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <p className="text-2xl text-gray-600 mb-4">
                Khởi đầu dự án web đầu tiên của bạn ngay bây giờ!
              </p>
              <button
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                onClick={() => {
                  setIsModalOpen(true);
                  sendGTMEvent({
                    event: "btnCreateNewWebsite",
                    value: "clicked_create_project",
                  });
                }}
              >
                <FaPlus className="mr-2" />
                Tạo trang web mới
              </button>
            </div>
          ) : // Nếu có dự án, hiển thị theo chế độ lưới hoặc danh sách
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.documentId}
                  className="cursor-pointer bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-300 relative flex flex-col p-4"
                >
                  {/* Bỏ Link bọc toàn bộ thẻ */}
                  <Link
                    href={`/projects/${project.documentId}/${project.default_page?.documentId}/edit`}
                    className="block flex-1"
                    prefetch
                    onClick={() => {
                      setMessage({
                        shownBackdrop: true,
                        backDropMessage:
                          "Đang mở website, vui lòng đợi trong giây lát...",
                      });
                      sendGTMEvent({
                        event: "linkOpenWebProject",
                        value: `clicked_open_project_${project.documentId}`,
                      });
                    }}
                  >
                    <Image
                      src={
                        _isEmpty(project.cover) ? defaultThumb : project.cover
                      }
                      alt={`${project.name} Cover`}
                      className="w-full h-32 object-cover rounded-md "
                      width={400}
                      height={400}
                      priority={true}
                      placeholder="blur"
                      blurDataURL={defaultThumb}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (target.src !== defaultThumb) {
                          target.src = defaultThumb;
                        }
                      }}
                    />
                  </Link>
                  <div className="mt-2 flex justify-between items-center">
                    {/* Phần chứa tên và trạng thái vẫn là link */}
                    <div>
                      <Link
                        href={`/projects/${project.documentId}/${project.default_page?.documentId}/edit`}
                        prefetch
                        onClick={() => {
                          setMessage({
                            shownBackdrop: true,
                            backDropMessage:
                              "Đang mở website, vui lòng đợi trong giây lát...",
                          });
                          sendGTMEvent({
                            event: "linkOpenWebProject",
                            value: `clicked_open_project_${project.documentId}`,
                          });
                        }}
                        className="cursor-pointer"
                      >
                        <h3 className="text-xl font-semibold text-gray-800 w-60 truncate">
                          {project.name}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                          {project.is_published
                            ? "Đã xuất bản"
                            : "Chưa xuất bản"}
                        </p>
                      </Link>
                    </div>
                    {/* Đặt Action Menu bên ngoài Link */}
                    <div>
                      <ActionMenu
                        onDelete={() => handleDelete(project.documentId)}
                        onEdit={() => handleEdit(project)} // Pass onEdit
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Chế độ xem danh sách
            <div className="space-y-4">
              {/* Hàng tiêu đề */}
              <div className="grid grid-cols-6 gap-4 items-center bg-gray-100 p-2 rounded-md font-bold">
                <div className="col-span-2 flex items-center">Tên</div>
                <div>Ngày tạo</div>
                <div>Ngày cập nhật</div>
                <div></div>
                {/* Cột Action đã được đổi thành rỗng */}
              </div>
              {/* Các hàng dự án */}
              {filteredProjects.map((project) => (
                <div
                  key={project.documentId}
                  className="cursor-pointer grid grid-cols-6 gap-4 items-center bg-white rounded-lg shadow hover:bg-gray-100 transition-colors duration-300 p-4"
                >
                  {/* Đặt Link chỉ vào phần tên của project */}
                  <Link
                    href={`/projects/${project.documentId}/${project.default_page?.documentId}/edit`}
                    className="col-span-2 flex items-center space-x-4"
                    prefetch
                    onClick={() => {
                      setMessage({
                        shownBackdrop: true,
                        backDropMessage:
                          "Đang mở website, vui lòng đợi trong giây lát...",
                      });
                      sendGTMEvent({
                        event: "linkOpenWebProject",
                        value: `clicked_open_project_${project.documentId}`,
                      });
                    }}
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 w-96 truncate">
                        {project.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {project.is_published ? "Đã xuất bản" : "Chưa xuất bản"}
                      </p>
                    </div>
                  </Link>
                  <div suppressHydrationWarning>
                    {new Date(project.createdAt).toLocaleDateString("vi-VN")}
                  </div>
                  <div suppressHydrationWarning>
                    {new Date(project.updatedAt).toLocaleDateString("vi-VN")}
                  </div>
                  <div className="text-center">
                    {/* Đặt Action Menu bên ngoài Link để tránh việc nhấn vào Action gây kích hoạt liên kết */}
                    <ActionMenu
                      onDelete={() => handleDelete(project.documentId)}
                      onEdit={() => handleEdit(project)} // Pass onEdit
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal tạo trang web mới */}
        <NewProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />

        {/* Popup xóa trang web */}
        {isDeleteModalOpen.isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Xóa trang web
              </h2>
              <p className="text-gray-600 mb-6">
                Bạn có chắc chắn muốn xóa trang web này không?
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition"
                  onClick={() =>
                    setIsDeleteModalOpen({ isOpen: false, projectId: null })
                  }
                >
                  Hủy
                </button>
                <button
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                  onClick={confirmDelete}
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Popup chỉnh sửa trang web */}
        {isEditModalOpen.isOpen && isEditModalOpen.project && (
          <EditProjectModal
            isOpen={isEditModalOpen.isOpen}
            onClose={() => setIsEditModalOpen({ isOpen: false, project: null })}
            project={isEditModalOpen.project}
            onSave={() => {
              setIsEditModalOpen({ isOpen: false, project: null });
              sendGTMEvent({
                event: "btnSaveEditProjectWeb",
                value: `clicked_save_project_in_home`,
              });
              router.refresh();
            }}
          />
        )}
      </main>
    </div>
  );
}
