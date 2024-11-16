// src/components/Footer.tsx
import React, { useState, useEffect } from "react";
import Link from "next/link";
import ReportModal from "./ReportModal";
import tinycolor from "tinycolor2";

interface FooterProps {
  pageBgColor: string;
}

const footerTexts = [
  "Được xây dựng bởi",
  "Cung cấp bởi",
  "Hỗ trợ phát triển từ",
  "Được vận hành bởi",
  "Được phát triển từ",
  "Khởi tạo bởi",
  "Powered by",
  "Tạo bởi",
  "Tạo miễn phí từ",
  "Quản lý bởi",
];

const anchorTexts = [
  "UYU - Tạo website miễn phí",
  "Nền tảng thiết kế web miễn phí UYU",
  "UYU - Công cụ tạo web kéo thả",
  "Trình tạo trang web tùy chỉnh UYU",
  "UYU - Giải pháp tạo web kéo thả",
  "UYU",
  "UYU - Biến ý tưởng thành web nhanh chóng",
];

/**
 * Hàm điều chỉnh màu sắc Footer dựa trên màu nền trang
 * @param bgColor Màu nền trang hiện tại (HEX)
 * @returns { bgFooter: string; textColor: string }
 */
function getFooterColors(bgColor: string): {
  bgFooter: string;
  textColor: string;
} {
  // Kiểm tra tính hợp lệ của bgColor, nếu không hợp lệ sử dụng màu nền mặc định
  const defaultBgColor = "#cccccc"; // Màu nền mặc định
  const color = tinycolor(bgColor);
  if (!color.isValid()) {
    console.warn(
      `Màu nền không hợp lệ: ${bgColor}. Sử dụng màu mặc định: ${defaultBgColor}`,
    );
    bgColor = defaultBgColor;
  }

  // Kiểm tra lại màu sau khi xử lý
  const adjustedColor = tinycolor(bgColor);

  // Xác định màu nền Footer dựa trên độ sáng của màu đầu vào
  const isLight = adjustedColor.isLight();
  let bgFooter: tinycolor.Instance;

  // Điều chỉnh màu nền Footer
  if (isLight) {
    bgFooter = adjustedColor.darken(30); // Tối hơn 30% nếu màu nền sáng
  } else {
    bgFooter = adjustedColor.lighten(30); // Sáng hơn 30% nếu màu nền tối
  }

  // Đảm bảo màu chữ có độ readable trên nền bgFooter
  const textColor = tinycolor
    .mostReadable(bgFooter, ["#ffffff", "#000000", "#dddddd"], {
      includeFallbackColors: true,
      level: "AA",
      size: "small",
    })
    .toHexString();

  // Trả về màu nền Footer và màu chữ
  return { bgFooter: bgFooter.toHexString(), textColor };
}

const Footer: React.FC<FooterProps> = ({ pageBgColor }) => {
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [footerText, setFooterText] = useState<string>("");
  const [anchorText, setAnchorText] = useState<string>("");
  const [colors, setColors] = useState<{ bgFooter: string; textColor: string }>(
    { bgFooter: "#ffffff", textColor: "#000000" },
  );

  useEffect(() => {
    const randomText =
      footerTexts[Math.floor(Math.random() * footerTexts.length)];
    const randomAnchor =
      anchorTexts[Math.floor(Math.random() * anchorTexts.length)];
    setFooterText(randomText);
    setAnchorText(randomAnchor);
    setColors(getFooterColors(pageBgColor));
  }, [pageBgColor]);

  return (
    <footer
      style={{ backgroundColor: colors.bgFooter, color: colors.textColor }}
      className="text-center py-1 px-2"
    >
      <div className="flex flex-wrap items-center justify-center space-x-2 text-xs">
        {footerText && (
          <>
            <Link href="https://uyu.vn" rel="nofollow" passHref>
              {footerText} <span className="cursor-pointer">{anchorText}</span>
            </Link>
            <span>|</span>
          </>
        )}
        <button
          className="text-xs transition-colors duration-200"
          onClick={() => setReportModalOpen(true)}
        >
          Phản hồi vi phạm
        </button>
      </div>

      {/* Popup Báo cáo */}
      {isReportModalOpen && (
        <ReportModal onClose={() => setReportModalOpen(false)} />
      )}
    </footer>
  );
};

export default Footer;
