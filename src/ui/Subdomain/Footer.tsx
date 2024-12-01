// src/components/Footer.tsx
import React, { useState, useEffect } from "react";
import Link from "next/link";
import ReportModal from "./ReportModal";
import tinycolor from "tinycolor2";

interface FooterProps {
  pageBgColor: string;
  reportId: number;
}

const anchorTexts = [
  "UYU - Trình tạo website tùy chỉnh",
  "Trang này được tạo miễn phí từ UYU",
  "Trang này được quản lý bởi UYU",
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

const Footer: React.FC<FooterProps> = ({ pageBgColor, reportId }) => {
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [footerText, setFooterText] = useState<string>("");
  const [colors, setColors] = useState<{ bgFooter: string; textColor: string }>(
    { bgFooter: "#ffffff", textColor: "#000000" },
  );

  useEffect(() => {
    const randomAnchor =
      anchorTexts[Math.floor(Math.random() * anchorTexts.length)];
    setFooterText(randomAnchor);
    setColors(getFooterColors(pageBgColor));
  }, [pageBgColor]);

  return (
    <footer
      style={{ backgroundColor: colors.bgFooter, color: colors.textColor }}
      className="obs text-center py-1 px-2"
    >
      <div className="obs flex flex-wrap items-center justify-center space-x-2 text-xs">
        {footerText && (
          <>
            <Link href="https://uyu.vn" rel="nofollow" target="_blank">
              <span className="obs cursor-pointer">{footerText}</span>
            </Link>
            <span>|</span>
          </>
        )}
        <button
          className="obs text-xs transition-colors duration-200"
          onClick={() => setReportModalOpen(true)}
        >
          Báo cáo vi phạm
        </button>
      </div>

      {/* Popup Báo cáo */}
      {isReportModalOpen && (
        <ReportModal
          onClose={() => setReportModalOpen(false)}
          reportId={reportId}
        />
      )}
    </footer>
  );
};

export default Footer;
