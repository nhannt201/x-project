// Chuỗi ngôn ngữ được giữ trong cùng file
import { MAX_SUBDOMAIN_LENGTH } from "@/utils/projectUltils";
import { WEB_TYPES } from "@/utils/constant";

export const strings = {
  createProject: "Tạo Trang Web Mới",
  close: "Đóng",
  projectName: "Tên web",
  enterProjectName: "Nhập tên trang web",
  subdomain: "Tên miền phụ",
  enterSubdomain: "Nhập tên miền phụ, có thể thay đổi sau đó",
  validating: "Đang kiểm tra...",
  available: "khả dụng",
  unavailable: "đã tồn tại",
  createAnother: "Tạo tên miền phụ khác",
  characters: "ký tự",
  cancel: "Hủy",
  create: "Tạo",
  nameRequired: "Tên trang web không được để trống.",
  nameTooLong: "Tên trang web không được vượt quá 25 ký tự.", // Thêm thông báo lỗi
  subdomainRequired: "Tên miền phụ không được để trống.",
  subdomainInvalid:
    "Tên miền phụ chỉ chứa chữ thường, số và dấu gạch ngang, không bắt đầu hoặc kết thúc bằng dấu gạch ngang.",
  subdomainTooLong: `Tên miền phụ không được vượt quá ${MAX_SUBDOMAIN_LENGTH} ký tự.`,
  subdomainTooShort: "phải có ít nhất 5 ký tự",
  subdomainExists: "đã tồn tại.",
  checkingSubdomain: "Đang kiểm tra tên miền phụ. Vui lòng chờ.",
  cannotCheckSubdomain: "Không thể kiểm tra tên miền phụ.",
  emptySubdomainError:
    "Không thể tạo tên miền phụ mới vì tên miền phụ hiện tại trống.",
  selectTemplate: "Chọn Mẫu",
  template: "Mẫu",
  select: "Chọn",
  selectedTemplate: "Đã chọn",
  preview: "Xem trước",
  ok: "OK",
  searchTemplates: "Tìm kiếm mẫu...",
  none: "Không có",
  ...WEB_TYPES,
};
