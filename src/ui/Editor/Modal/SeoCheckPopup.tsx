// SeoCheckPopup.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { IconType } from "react-icons";
import Link from "next/link";
import escapeRegExp from "lodash/escapeRegExp";

interface SeoCheckPopupProps {
  onClose: () => void;
  title?: string;
  description?: string;
  content?: string;
  path?: string;
  siteName?: string;
  keywords?: string; // Chuỗi từ khóa, phân tách bằng dấu phẩy
  hasThumbnail?: boolean; // Cho biết có ảnh thu nhỏ không
  hasFavicon?: boolean; // Cho biết có favicon không
  domain?: string | null; // Tên miền chính, nếu có
  isIndexable?: boolean; // Cho biết trang có được index bởi công cụ tìm kiếm không
  activeView?: "desktop" | "tablet" | "mobile";
}

interface ScoringResult {
  key: string;
  score: number;
  maxScore: number;
  isGood: boolean;
  description: string;
}

interface SeoScore {
  individualScores: ScoringResult[];
  totalScore: number;
}

const scoringCriteria = [
  // Tiêu đề Trang
  (params: { title: string; siteName: string }): ScoringResult => {
    const { title } = params;
    let score = 0;
    let description = "";
    if (title.length >= 50 && title.length <= 60) {
      score = 25; // Tốt
      description = "Độ dài tiêu đề là tốt.";
    } else if (title.length > 40 && title.length < 70) {
      score = 15; // Trung bình
      description =
        "Độ dài tiêu đề không hoàn toàn tối ưu. Hãy giữ tiêu đề trong khoảng 50-60 ký tự.";
    } else {
      score = 0; // Kém
      description =
        "Độ dài tiêu đề không tối ưu. Hãy giữ tiêu đề trong khoảng 50-60 ký tự.";
    }
    const isGood = score >= 20;
    return {
      key: "titleLength",
      score,
      maxScore: 25,
      isGood,
      description,
    };
  },

  // Mô tả Trang
  (params: { description: string }): ScoringResult => {
    const { description } = params;
    const descriptionLength = description.length;
    let score = 0;
    let descriptionText = "";

    if (descriptionLength >= 150 && descriptionLength <= 160) {
      score = 20; // Đạt tối đa điểm cho mô tả tối ưu
      descriptionText = "Độ dài mô tả tốt.";
    } else if (descriptionLength < 120) {
      score = 0; // Mô tả quá ngắn
      descriptionText =
        "Mô tả quá ngắn, hãy giữ mô tả trong khoảng 150-160 ký tự để tối ưu hóa.";
    } else if (descriptionLength > 180) {
      score = 0; // Mô tả quá dài
      descriptionText =
        "Mô tả quá dài, hãy giữ mô tả trong khoảng 150-160 ký tự để tối ưu hóa.";
    } else {
      score = 10; // Độ dài không hoàn toàn tối ưu
      descriptionText =
        "Độ dài mô tả không hoàn toàn tối ưu. Hãy giữ mô tả trong khoảng 150-160 ký tự.";
    }

    return {
      key: "descriptionLength",
      score,
      maxScore: 20,
      isGood: score === 20,
      description: descriptionText,
    };
  },

  // Nội dung
  (params: { content: string }): ScoringResult => {
    const { content } = params;
    let score = 0;
    let descriptionText = "";
    if (content.length >= 500) {
      // Tối ưu độ dài nội dung
      score = 30; // Tốt
      descriptionText = "Nội dung của bạn đủ dài và phong phú.";
    } else if (content.length >= 300) {
      score = 20; // Trung bình
      descriptionText = "Nội dung hơi ngắn. Hãy viết ít nhất 500 ký tự.";
    } else {
      score = 5; // Kém
      descriptionText =
        "Nội dung không đủ dài hoặc thiếu phong phú. Hãy viết ít nhất 500 ký tự.";
    }
    const isGood = score >= 30;
    return {
      key: "contentLength",
      score,
      maxScore: 30,
      isGood,
      description: descriptionText,
    };
  },

  // Đường Dẫn Trang
  (params: { path: string }): ScoringResult => {
    const { path } = params;
    const pathRegex = /^[a-z0-9-\/]+$/;
    let score = 0;
    let descriptionText = "";
    if (path.length <= 50 && pathRegex.test(path)) {
      score = 20; // Tốt
      descriptionText = "Đường dẫn của bạn là thân thiện.";
    } else if (path.length <= 70 && pathRegex.test(path)) {
      score = 10; // Trung bình
      descriptionText =
        "Đường dẫn hơi dài. Hãy giữ đường dẫn dưới 70 ký tự và sử dụng dấu gạch ngang.";
    } else {
      score = 0; // Kém
      descriptionText =
        "Đường dẫn không thân thiện. Hãy sử dụng các ký tự thường và dấu gạch ngang.";
    }
    const isGood = score >= 20;
    return {
      key: "pathFormat",
      score,
      maxScore: 20,
      isGood,
      description: descriptionText,
    };
  },

  // Từ khóa có mặt trong nội dung
  (params: { content: string; keywords: string[] }): ScoringResult => {
    const { content, keywords } = params;
    let score = 0;
    const lowerContent = content.toLowerCase();
    keywords.forEach((keyword) => {
      const lowerKeyword = keyword.toLowerCase();
      const regex = new RegExp(`\\b${lowerKeyword}\\b`, "g");
      const matches = lowerContent.match(regex);
      if (matches) {
        score += 5 * matches.length; // Mỗi từ khóa hiện diện thêm 5 điểm
      }
    });
    score = Math.min(score, 20); // Tối đa 20 điểm
    const isGood = score > 0;
    const keywordCount = score / 5;
    const descriptionText =
      score > 0
        ? `Có ${keywordCount} từ khóa được bao gồm trong nội dung.`
        : "Không có từ khóa nào được bao gồm trong nội dung.";
    return {
      key: "keywordPresence",
      score,
      maxScore: 20,
      isGood,
      description: descriptionText,
    };
  },

  // Mật độ từ khóa
  (params: { content: string; keywords: string[] }): ScoringResult => {
    const { content, keywords } = params;
    const lowerContent = content.toLowerCase();
    const words = lowerContent.match(/\b\w+\b/g) || [];
    const wordCount = words.length;
    let totalKeywordCount = 0;

    keywords.forEach((keyword) => {
      const lowerKeyword = keyword.toLowerCase();
      const escapedKeyword = escapeRegExp(lowerKeyword);
      if (lowerKeyword.includes(" ")) {
        // Regex để match chính xác cụm từ
        const regex = new RegExp(`(?<!\\w)${escapedKeyword}(?!\\w)`, "g");
        const matches = lowerContent.match(regex);
        if (matches) {
          // Số từ trong cụm từ
          const wordInKeyword = lowerKeyword.split(/\s+/).length;
          totalKeywordCount += matches.length * wordInKeyword;
        }
      } else {
        // Regex với word boundaries cho từ khóa đơn
        const regex = new RegExp(`\\b${escapedKeyword}\\b`, "g");
        const matches = lowerContent.match(regex);
        if (matches) {
          totalKeywordCount += matches.length;
        }
      }
    });

    const keywordDensity =
      wordCount > 0 ? (totalKeywordCount / wordCount) * 100 : 0;
    let score = 0;
    let descriptionText = "";
    if (keywordDensity >= 1 && keywordDensity <= 3) {
      score = 10; // Tốt
      descriptionText = "Mật độ từ khóa là tốt.";
    } else if (keywordDensity > 3 && keywordDensity <= 5) {
      score = 5; // Trung bình
      descriptionText =
        "Mật độ từ khóa hơi cao. Hãy điều chỉnh để đạt mật độ từ khóa trong khoảng 1-3%.";
    } else {
      score = 0; // Kém
      descriptionText =
        "Mật độ từ khóa không hợp lý. Hãy đảm bảo mật độ từ khóa trong khoảng 1-3%.";
    }
    const isGood = score === 10;
    const kdPercent = keywordDensity.toFixed(2);
    return {
      key: "keywordDensity",
      score,
      maxScore: 10,
      isGood,
      description: `Mật độ từ khóa: ${kdPercent}%. ${descriptionText}`,
    };
  },

  // Sự hiện diện của ảnh thu nhỏ
  (params: { hasThumbnail: boolean }): ScoringResult => {
    const { hasThumbnail } = params;
    const score = hasThumbnail ? 10 : 0;
    const isGood = hasThumbnail;
    const descriptionText = hasThumbnail
      ? "Ảnh thu nhỏ được cung cấp."
      : "Không có ảnh thu nhỏ. Hãy thêm ảnh thu nhỏ để cải thiện SEO.";
    return {
      key: "thumbnailPresence",
      score,
      maxScore: 10,
      isGood,
      description: descriptionText,
    };
  },

  // Sự hiện diện của favicon
  (params: { hasFavicon: boolean }): ScoringResult => {
    const { hasFavicon } = params;
    const score = hasFavicon ? 10 : 0;
    const isGood = hasFavicon;
    const descriptionText = hasFavicon
      ? "Favicon được cung cấp."
      : "Không có favicon. Hãy thêm favicon để cải thiện nhận diện thương hiệu.";
    return {
      key: "faviconPresence",
      score,
      maxScore: 10,
      isGood,
      description: descriptionText,
    };
  },

  // Domain (Chỉ sử dụng Domain)
  (params: { domain?: string | null }): ScoringResult => {
    const { domain } = params;
    let score = 0;
    let descriptionText = "";
    if (domain) {
      score = 15; // Tốt
      descriptionText = "Tên miền chính được cung cấp, điều này tốt cho SEO.";
    } else {
      score = 0; // Kém
      descriptionText =
        "Không cung cấp tên miền chính. Hãy thêm tên miền để cải thiện SEO.";
    }
    const isGood = score >= 15;
    return {
      key: "domain",
      score,
      maxScore: 15,
      isGood,
      description: descriptionText,
    };
  },

  // Quyền lập chỉ mục
  (params: { isIndexable: boolean }): ScoringResult => {
    const { isIndexable } = params;
    const score = isIndexable ? 20 : 0;
    const isGood = isIndexable;
    const descriptionText = isIndexable
      ? "Trang của bạn được các công cụ tìm kiếm lập chỉ mục."
      : "Trang của bạn không được các công cụ tìm kiếm lập chỉ mục. Hãy thay đổi thiết lập nếu cần.";
    return {
      key: "indexingPermission",
      score,
      maxScore: 20,
      isGood,
      description: descriptionText,
    };
  },

  // Thêm các tiêu chí chấm điểm khác nếu cần
];

const calculateSeoScore = (params: {
  title: string;
  description: string;
  content: string;
  path: string;
  siteName: string;
  keywords: string[];
  hasThumbnail: boolean;
  hasFavicon: boolean;
  domain?: string | null;
  isIndexable: boolean;
}): SeoScore => {
  const individualScores: ScoringResult[] = scoringCriteria.map((criterion) =>
    criterion(params),
  );

  const totalScore = individualScores.reduce(
    (acc, curr) => acc + curr.score,
    0,
  );

  return { individualScores, totalScore };
};

const SeoCheckPopup: React.FC<SeoCheckPopupProps> = ({
  onClose = () => {},
  title = "",
  description = "",
  content = "",
  path = "",
  siteName = "",
  keywords = "",
  hasThumbnail = false,
  hasFavicon = false,
  domain = null,
  isIndexable = true,
  activeView = "desktop",
}) => {
  // Tham chiếu tới popup container
  const popupRef = useRef<HTMLDivElement>(null);

  // Hàm để xử lý việc nhấp chuột ra ngoài popup
  const handleClickOutside = (event: MouseEvent) => {
    if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
      onClose();
    }
  };

  useEffect(() => {
    // Thêm trình lắng nghe sự kiện click
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      // Gỡ bỏ trình lắng nghe khi component bị hủy
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const keywordArray = useMemo(
    () =>
      keywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k),
    [keywords],
  );

  const seoScore: SeoScore = useMemo(
    () =>
      calculateSeoScore({
        title,
        description,
        content,
        path,
        siteName,
        keywords: keywordArray,
        hasThumbnail,
        hasFavicon,
        domain,
        isIndexable,
      }),
    [
      title,
      description,
      content,
      path,
      siteName,
      keywordArray,
      hasThumbnail,
      hasFavicon,
      domain,
      isIndexable,
    ],
  );

  const getScoreLabel = (score: number): { label: string; color: string } => {
    if (score >= 160) return { label: "Quá tốt", color: "text-green-600" };
    if (score >= 140) return { label: "Tốt", color: "text-blue-600" };
    if (score >= 100) return { label: "Trung bình", color: "text-yellow-600" };
    if (score >= 70) return { label: "Kém", color: "text-orange-600" };
    return { label: "Yếu", color: "text-red-600" };
  };

  const scoreLabel = getScoreLabel(seoScore.totalScore);

  // Đảm bảo đường dẫn bắt đầu bằng "/"
  const formattedPath = path.startsWith("/") ? path : `/${path}`;

  // Hàm để cắt ngắn văn bản
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return (
      <>
        {text.substring(0, maxLength)}...
        <button
          className="text-blue-500 ml-2"
          onClick={() =>
            setShowFullContent((prev) => ({
              ...prev,
              [text]: !prev[text],
            }))
          }
        >
          Xem thêm
        </button>
      </>
    );
  };

  // State để quản lý việc hiển thị toàn bộ nội dung
  const [showFullContent, setShowFullContent] = useState<{
    [key: string]: boolean;
  }>({});

  // Hàm điều chỉnh nội dung để tránh lặp lại tên trang web nếu đã có trong tiêu đề
  const adjustedContent = useMemo(() => {
    if (
      siteName &&
      title.toLowerCase().includes(siteName.toLowerCase()) &&
      content.toLowerCase().includes(siteName.toLowerCase())
    ) {
      return content.replace(new RegExp(siteName, "gi"), "").trim();
    }
    return content;
  }, [siteName, title, content]);

  // Tạo danh sách gợi ý cải thiện SEO
  const suggestions = useMemo(() => {
    const suggestionsList: { text: string; isGood: boolean }[] = [];

    seoScore.individualScores.forEach((criterion) => {
      suggestionsList.push({
        text: criterion.description,
        isGood: criterion.isGood,
      });
    });

    // Thêm gợi ý dựa trên các input hiện có
    if (!hasThumbnail) {
      suggestionsList.push({
        text: "Thêm ảnh thu nhỏ để cải thiện SEO và tăng tỉ lệ nhấp.",
        isGood: false,
      });
    }

    if (!hasFavicon) {
      suggestionsList.push({
        text: "Thêm favicon để nâng cao nhận diện thương hiệu.",
        isGood: false,
      });
    }

    if (!domain) {
      suggestionsList.push({
        text: "Thêm tên miền chính để cải thiện SEO.",
        isGood: false,
      });
    }

    if (!isIndexable) {
      suggestionsList.push({
        text: "Cho phép các công cụ tìm kiếm lập chỉ mục trang của bạn.",
        isGood: false,
      });
    }

    return suggestionsList;
  }, [seoScore, hasThumbnail, hasFavicon, domain, isIndexable]);

  // Hàm lấy màu nền dựa trên màu của label
  const getBackgroundColor = (colorClass: string): string => {
    const colorMap: { [key: string]: string } = {
      "text-green-600": "bg-green-500",
      "text-blue-600": "bg-blue-500",
      "text-yellow-600": "bg-yellow-500",
      "text-orange-600": "bg-orange-500",
      "text-red-600": "bg-red-500",
    };
    return colorMap[colorClass] || "bg-gray-500";
  };

  // Component hiển thị icon dựa trên trạng thái điểm
  const IconTypeComponent: React.FC<{ isGood: boolean }> = ({ isGood }) => {
    const Icon: IconType = isGood ? FaCheckCircle : FaTimesCircle;
    const color = isGood ? "text-green-500" : "text-red-500";
    return <Icon className={`w-5 h-5 ${color}`} />;
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-60">
      <div
        ref={popupRef}
        className={`bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-11/12 max-w-4xl ${
          activeView === "mobile" ? "h-5/6" : "h-auto"
        } max-h-[80vh] flex flex-col`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-300 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">
            Kiểm Tra SEO -{" "}
            {activeView.charAt(0).toUpperCase() + activeView.slice(1)}
          </h2>
        </div>

        {/* Main Content with Scroll */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Total Score */}
          <div className="flex flex-col items-center">
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center text-white text-4xl font-bold ${getBackgroundColor(
                scoreLabel.color,
              )} shadow-lg border-4 ${
                scoreLabel.color === "text-green-600"
                  ? "border-green-600"
                  : scoreLabel.color === "text-blue-600"
                    ? "border-blue-600"
                    : scoreLabel.color === "text-yellow-600"
                      ? "border-yellow-600"
                      : scoreLabel.color === "text-orange-600"
                        ? "border-orange-600"
                        : "border-red-600"
              } hover:scale-110 transition-transform duration-300`}
            >
              {seoScore.totalScore}
            </div>
            <span className={`mt-4 font-semibold ${scoreLabel.color}`}>
              {scoreLabel.label}
            </span>
            {/* Hiển thị tổng điểm */}
            <span className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Tổng điểm: {seoScore.totalScore} /{" "}
              {seoScore.individualScores.reduce(
                (acc, curr) => acc + curr.maxScore,
                0,
              )}
            </span>
          </div>

          {/* SEO Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
              Thông Tin SEO
            </h3>
            <div className="space-y-4">
              {seoScore.individualScores.map((criterion) => (
                <div
                  key={criterion.key}
                  className="flex flex-col bg-gray-100 dark:bg-gray-700 p-4 rounded-lg shadow-inner"
                >
                  <div className="flex items-start">
                    <span className="font-semibold w-40 text-gray-700 dark:text-gray-300 capitalize">
                      {(() => {
                        // Custom labels for specific criteria
                        const labels: { [key: string]: string } = {
                          titleLength: "Tiêu đề Trang",
                          descriptionLength: "Mô tả Trang",
                          contentLength: "Nội dung",
                          pathFormat: "Đường Dẫn Trang",
                          keywordPresence: "Từ khóa",
                          keywordDensity: "Mật độ Từ khóa",
                          thumbnailPresence: "Ảnh Thu nhỏ",
                          faviconPresence: "Favicon",
                          domain: "Tên miền",
                          indexingPermission: "Quyền lập chỉ mục",
                        };
                        return labels[criterion.key] || criterion.key;
                      })()}
                      :
                    </span>
                    <p className="text-gray-800 dark:text-gray-100 flex-1">
                      {/* Dynamic Content Based on Criterion */}
                      {(() => {
                        switch (criterion.key) {
                          case "titleLength":
                            return title.length > 100
                              ? showFullContent[title]
                                ? title
                                : truncateText(title, 100)
                              : title || "Chưa có tiêu đề";
                          case "descriptionLength":
                            return description.length > 150
                              ? showFullContent[description]
                                ? description
                                : truncateText(description, 150)
                              : description || "Chưa có mô tả";
                          case "contentLength":
                            return adjustedContent.length > 500
                              ? showFullContent[adjustedContent]
                                ? adjustedContent
                                : truncateText(adjustedContent, 500)
                              : adjustedContent || "Chưa có nội dung";
                          case "pathFormat":
                            return formattedPath || "Chưa có đường dẫn";
                          case "keywordPresence":
                            return keywordArray.length > 0
                              ? keywordArray.join(", ")
                              : "Không có từ khóa";
                          case "keywordDensity":
                            const kdScore =
                              seoScore.individualScores.find(
                                (s) => s.key === "keywordDensity",
                              )?.score || 0;
                            const kdPercent = ((kdScore / 10) * 3).toFixed(2);
                            return kdScore > 0 ? `${kdPercent}%` : "0%";
                          case "thumbnailPresence":
                            return criterion.isGood
                              ? "Đã cung cấp ảnh thu nhỏ."
                              : "Không có ảnh thu nhỏ.";
                          case "faviconPresence":
                            return criterion.isGood
                              ? "Đã cung cấp favicon."
                              : "Không có favicon.";
                          case "domain":
                            return domain
                              ? `Tên miền: ${domain}`
                              : "Không xác định được tên miền.";
                          case "indexingPermission":
                            return isIndexable
                              ? "Trang được phép lập chỉ mục."
                              : "Trang không được phép lập chỉ mục.";
                          // Thêm các case cho các tiêu chí khác nếu cần
                          default:
                            return "";
                        }
                      })()}
                    </p>
                  </div>
                  {/* Hiển thị mô tả cho điểm chấm */}
                  <div className="flex items-center mt-2">
                    <IconTypeComponent isGood={criterion.isGood} />
                    <span className="ml-2 text-gray-700 dark:text-gray-300">
                      {criterion.description}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* SEO Improvement Suggestions */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                Gợi ý cải thiện SEO:
              </h3>
              <ul className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start">
                    <IconTypeComponent isGood={suggestion.isGood} />
                    <span className="ml-2 text-gray-700 dark:text-gray-300">
                      {suggestion.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Disclaimer */}
            <div className="mt-6 text-sm text-gray-600 dark:text-gray-400">
              <p>
                Kết quả chỉ mang tính chất tham khảo. Vui lòng tham khảo thêm
                tài liệu:{" "}
                <Link
                  href="https://developers.google.com/search?hl=vi"
                  target="_blank"
                  className={"text-blue-500"}
                >
                  Cách đưa trang web của bạn lên Google Tìm kiếm
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-300 dark:border-gray-700 flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded transition-colors duration-200 bg-gray-300 text-gray-700 dark:bg-gray-600 dark:text-gray-200 hover:bg-gray-400 dark:hover:bg-gray-500"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeoCheckPopup;
