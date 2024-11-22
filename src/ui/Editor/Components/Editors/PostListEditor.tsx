import React, { useState, useEffect, useCallback } from "react";
import { EditorComponentProps } from "@/types/editor";
import Select, { ActionMeta, MultiValue } from "react-select";
import debounce from "lodash/debounce";
import { PostListType } from "@/types/layout";
import { PageOption } from "@/types/page";

interface OptionType {
  value: string;
  label: string;
}

const shadowOptions = [
  { value: "shadow-sm", label: "Đổ bóng nhỏ" },
  { value: "shadow", label: "Đổ bóng mặc định" },
  { value: "shadow-md", label: "Đổ bóng trung bình" },
  { value: "shadow-lg", label: "Đổ bóng lớn" },
  { value: "shadow-xl", label: "Đổ bóng rất lớn" },
  { value: "shadow-2xl", label: "Đổ bóng 2x lớn" },
  { value: "shadow-inner", label: "Đổ bóng bên trong" },
  { value: "shadow-none", label: "Không có đổ bóng" },
];

// Custom ClearIndicator component that renders nothing
const ClearIndicator = () => null;

const PostListEditor: React.FC<EditorComponentProps> = ({
  data,
  updateData,
  pageOptions = [],
}) => {
  const {
    selectedPageIds = [],
    defaultDisplayCount = 5,
    columns = "auto",
    rows = "auto",
    borderColor = "#000000",
    backgroundColor = "#ffffff",
    shadowClass = "shadow",
    borderRadius = 8,
    customHeight = 200,
    customWidth = 300,
    sortOrder = "newest",
    filterKeywords = [],
    displayImage = true,
    displayTitle = true,
    displayDescription = true,
  } = data as PostListType;

  const [selectedIds, setSelectedIds] = useState<string[]>(selectedPageIds);
  const [displayCount, setDisplayCount] = useState<number>(defaultDisplayCount);
  const [columnCount, setColumnCount] = useState<number | "auto">(columns);
  const [rowCount, setRowCount] = useState<number | "auto">(rows);
  const [borderClr, setBorderClr] = useState<string>(borderColor);
  const [bgColor, setBgColor] = useState<string>(backgroundColor);
  const [shadowCls, setShadowCls] = useState<string>(shadowClass);
  const [borderRadiusPx, setBorderRadiusPx] = useState<number>(borderRadius);
  const [heightPx, setHeightPx] = useState<number>(customHeight);
  const [widthPx, setWidthPx] = useState<number>(customWidth);
  const [sort, setSort] = useState<"newest" | "oldest">(sortOrder);
  const [keywords, setKeywords] = useState<string[]>(filterKeywords);
  const [showImage, setShowImage] = useState<boolean>(displayImage);
  const [showTitle, setShowTitle] = useState<boolean>(displayTitle);
  const [showDescription, setShowDescription] =
    useState<boolean>(displayDescription);

  // Debounce để tối ưu hiệu suất khi cập nhật dữ liệu
  const debounceUpdate = useCallback(
    debounce((newConfig: PostListType) => {
      updateData(newConfig);
    }, 200),
    [updateData],
  );

  // Debounced functions for color updates
  const debouncedSetBorderClr = useCallback(
    debounce((color: string) => {
      setBorderClr(color);
      debounceUpdate({
        selectedPageIds: selectedIds,
        defaultDisplayCount: displayCount,
        columns: columnCount,
        rows: rowCount,
        borderColor: color,
        backgroundColor: bgColor,
        shadowClass: shadowCls,
        borderRadius: borderRadiusPx,
        customHeight: heightPx,
        customWidth: widthPx,
        sortOrder: sort,
        filterKeywords: keywords,
        displayImage: showImage,
        displayTitle: showTitle,
        displayDescription: showDescription,
      });
    }, 200),
    [
      selectedIds,
      displayCount,
      columnCount,
      rowCount,
      bgColor,
      shadowCls,
      borderRadiusPx,
      heightPx,
      widthPx,
      sort,
      keywords,
      showImage,
      showTitle,
      showDescription,
      debounceUpdate,
    ],
  );

  const debouncedSetBgColor = useCallback(
    debounce((color: string) => {
      setBgColor(color);
      debounceUpdate({
        selectedPageIds: selectedIds,
        defaultDisplayCount: displayCount,
        columns: columnCount,
        rows: rowCount,
        borderColor: borderClr,
        backgroundColor: color,
        shadowClass: shadowCls,
        borderRadius: borderRadiusPx,
        customHeight: heightPx,
        customWidth: widthPx,
        sortOrder: sort,
        filterKeywords: keywords,
        displayImage: showImage,
        displayTitle: showTitle,
        displayDescription: showDescription,
      });
    }, 200),
    [
      selectedIds,
      displayCount,
      columnCount,
      rowCount,
      borderClr,
      shadowCls,
      borderRadiusPx,
      heightPx,
      widthPx,
      sort,
      keywords,
      showImage,
      showTitle,
      showDescription,
      debounceUpdate,
    ],
  );

  // Cập nhật dữ liệu khi các trạng thái khác thay đổi
  useEffect(() => {
    debounceUpdate({
      selectedPageIds: selectedIds,
      defaultDisplayCount: displayCount,
      columns: columnCount,
      rows: rowCount,
      borderColor: borderClr,
      backgroundColor: bgColor,
      shadowClass: shadowCls,
      borderRadius: borderRadiusPx,
      customHeight: heightPx,
      customWidth: widthPx,
      sortOrder: sort,
      filterKeywords: keywords,
      displayImage: showImage,
      displayTitle: showTitle,
      displayDescription: showDescription,
    });
  }, [
    selectedIds,
    displayCount,
    columnCount,
    rowCount,
    borderClr,
    bgColor,
    shadowCls,
    borderRadiusPx,
    heightPx,
    widthPx,
    sort,
    keywords,
    showImage,
    showTitle,
    showDescription,
    debounceUpdate,
  ]);

  // Tạo các option cho react-select
  const postOptions: OptionType[] = pageOptions.map((page: PageOption) => ({
    value: page.id,
    label: page.title,
  }));

  // Thu thập các từ khóa duy nhất từ pageOptions
  const uniqueKeywordsSet = new Set<string>();
  pageOptions.forEach((page) => {
    if (page.keywords) {
      page.keywords.split(",").forEach((k) => uniqueKeywordsSet.add(k.trim()));
    }
  });
  const uniqueKeywords = Array.from(uniqueKeywordsSet);

  const keywordOptions: OptionType[] = uniqueKeywords.map((k) => ({
    value: k,
    label: k,
  }));

  // Xử lý khi chọn bài viết
  const handlePostSelectChange = (
    selectedOptions: MultiValue<OptionType>,
    _actionMeta: ActionMeta<OptionType>,
  ) => {
    const ids = selectedOptions.map((option) => option.value);
    setSelectedIds(ids);
  };

  // Xử lý khi chọn từ khóa
  const handleKeywordChange = (
    selectedOptions: MultiValue<OptionType>,
    _actionMeta: ActionMeta<OptionType>,
  ) => {
    const selectedKeywords = selectedOptions.map((option) => option.value);
    setKeywords(selectedKeywords);
  };

  // Tìm các option đã chọn
  const selectedPostOptions = postOptions.filter((option) =>
    selectedIds.includes(option.value),
  );

  const selectedKeywordOptions = keywordOptions.filter((option) =>
    keywords.includes(option.value),
  );

  return (
    <div className="space-y-4">
      {/* Số lượng bài viết hiển thị mặc định */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Số lượng bài viết hiển thị mặc định:
        </label>
        <input
          type="number"
          value={displayCount}
          onChange={(e) => setDisplayCount(parseInt(e.target.value) || 1)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={1}
        />
      </div>

      {/* Chọn bài viết từ danh sách */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chọn bài viết:
        </label>
        <Select
          isMulti
          value={selectedPostOptions}
          onChange={handlePostSelectChange}
          options={postOptions}
          components={{ ClearIndicator }}
          className="mt-1"
          placeholder="Chọn bài viết..."
          menuPortalTarget={document.body}
          styles={{
            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          }}
        />
      </div>

      {/* Cấu hình số cột */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Số cột hiển thị:
        </label>
        <input
          type="number"
          value={columnCount !== "auto" ? columnCount : ""}
          onChange={(e) =>
            setColumnCount(e.target.value ? parseInt(e.target.value) : "auto")
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={1}
          placeholder="Auto"
        />
        <small className="text-gray-500">Để trống để tự động</small>
      </div>

      {/* Cấu hình số hàng */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Số hàng hiển thị:
        </label>
        <input
          type="number"
          value={rowCount !== "auto" ? rowCount : ""}
          onChange={(e) =>
            setRowCount(e.target.value ? parseInt(e.target.value) : "auto")
          }
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={1}
          placeholder="Auto"
        />
        <small className="text-gray-500">Để trống để tự động</small>
      </div>

      {/* Chỉnh màu viền của bài viết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu viền của bài viết:
        </label>
        <input
          type="color"
          value={borderClr}
          onChange={(e) => debouncedSetBorderClr(e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chỉnh màu nền của bài viết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Màu nền của bài viết:
        </label>
        <input
          type="color"
          value={bgColor}
          onChange={(e) => debouncedSetBgColor(e.target.value)}
          className="mt-1 block w-full"
        />
      </div>

      {/* Chọn Shadow của bài viết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Đổ bóng của bài viết:
        </label>
        <Select
          value={shadowOptions.find((option) => option.value === shadowCls)}
          onChange={(selectedOption) => {
            if (selectedOption) {
              setShadowCls(selectedOption.value);
              debounceUpdate({
                selectedPageIds: selectedIds,
                defaultDisplayCount: displayCount,
                columns: columnCount,
                rows: rowCount,
                borderColor: borderClr,
                backgroundColor: bgColor,
                shadowClass: selectedOption.value,
                borderRadius: borderRadiusPx,
                customHeight: heightPx,
                customWidth: widthPx,
                sortOrder: sort,
                filterKeywords: keywords,
                displayImage: showImage,
                displayTitle: showTitle,
                displayDescription: showDescription,
              });
            }
          }}
          options={shadowOptions}
          components={{ ClearIndicator }}
          className="mt-1"
          placeholder="Chọn đổ bóng..."
          menuPortalTarget={document.body}
          styles={{
            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          }}
        />
      </div>

      {/* Chỉnh độ bo góc */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Độ bo góc (px) của bài viết:
        </label>
        <input
          type="number"
          value={borderRadiusPx}
          onChange={(e) => setBorderRadiusPx(parseInt(e.target.value) || 0)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
        />
      </div>

      {/* Chỉnh height và width */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều cao của bài viết (px):
        </label>
        <input
          type="number"
          value={heightPx}
          onChange={(e) => setHeightPx(parseInt(e.target.value) || 0)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Chiều rộng của bài viết (px):
        </label>
        <input
          type="number"
          value={widthPx}
          onChange={(e) => setWidthPx(parseInt(e.target.value) || 0)}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
          min={0}
        />
      </div>

      {/* Chọn thứ tự bài viết */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Thứ tự bài viết:
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
          className="mt-1 block w-full border border-gray-300 rounded-md p-2"
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
        </select>
      </div>

      {/* Chọn lọc theo từ khóa */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Lọc theo từ khóa:
        </label>
        <Select
          isMulti
          value={selectedKeywordOptions}
          onChange={handleKeywordChange}
          options={keywordOptions}
          components={{ ClearIndicator }}
          className="mt-1"
          placeholder="Chọn từ khóa..."
          menuPortalTarget={document.body}
          styles={{
            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          }}
        />
      </div>

      {/* Tùy chọn hiển thị các thành phần */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Tùy chọn hiển thị:
        </label>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={showImage}
            onChange={(e) => setShowImage(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <span className="ml-2 text-sm text-gray-700">Hiển thị ảnh</span>
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={showTitle}
            onChange={(e) => setShowTitle(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <span className="ml-2 text-sm text-gray-700">Hiển thị tiêu đề</span>
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={showDescription}
            onChange={(e) => setShowDescription(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <span className="ml-2 text-sm text-gray-700">Hiển thị mô tả</span>
        </div>
      </div>
    </div>
  );
};

export default PostListEditor;
