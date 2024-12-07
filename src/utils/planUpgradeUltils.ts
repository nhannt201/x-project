import { PlanFeatures } from "@/types/user";

export const featuresList: Array<{ name: string; key: keyof PlanFeatures }> = [
  { name: "Trỏ tên miền miễn phí", key: "freeDomain" },
  { name: "Tên miền phụ .uyu.vn", key: "uyuSubdomain" },
  { name: "Không giới hạn băng thông", key: "unlimitedBandwidth" },
  { name: "Lưu trữ", key: "storage" },
  { name: "Số trang", key: "pages" },
  { name: "Giới hạn thành phần mỗi trang", key: "componentLimit" },
  { name: "Số lượng website", key: "maxWebsites" },
  { name: "Xuất PDF/PNG", key: "exportMedia" },
  { name: "Component cơ bản", key: "basicComponents" },
  { name: "Component nâng cao", key: "advancedComponents" },
  { name: "Tái sử dụng component", key: "componentReuse" },
  { name: "Công cụ hỗ trợ SEO", key: "seoTools" },
  { name: "Không quảng cáo", key: "noAds" },
  { name: "Tính năng nâng cao", key: "advancedFeatures" },
  { name: "Tính năng thử nghiệm", key: "previewFeatures" },
];
