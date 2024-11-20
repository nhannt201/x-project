import React, { useEffect, useState, useRef } from "react";
import Select from "react-select"; // Thêm import react-select
import { EditorComponentProps } from "@/types/editor";
import { FlowActionType, FlowTriggerType, FlowType } from "@/types/layout";
import { PageOption } from "@/types/page";

interface ComponentOption {
  value: string;
  label: string;
}

interface FlowEditorProps {
  pageOptions: PageOption[];
  componentOptions: ComponentOption[]; // Thêm componentOptions
}

const FlowEditor: React.FC<EditorComponentProps & FlowEditorProps> = ({
  pageOptions,
  componentOptions, // Nhận componentOptions từ props
  data,
  updateData,
}) => {
  const flowData = data as FlowType;

  // Khởi tạo trạng thái từ props.data
  const [triggerType, setTriggerType] = useState<FlowTriggerType>(
    flowData.triggerType || "none",
  );
  const [actionType, setActionType] = useState<FlowActionType>(
    flowData.actionType || "none",
  );

  const [urlOption, setUrlOption] = useState<"selectPage" | "customUrl">(
    flowData.pageId ? "selectPage" : "customUrl",
  );
  const [selectedPage, setSelectedPage] = useState<
    PageOption | null | undefined
  >(
    flowData.pageId
      ? pageOptions.find((page) => page.id === flowData.pageId)
      : null,
  );
  const [customUrl, setCustomUrl] = useState(flowData.url || "");
  const [openInNewTab, setOpenInNewTab] = useState(
    flowData.openInNewTab || false,
  );
  const [emailAddress, setEmailAddress] = useState(flowData.emailAddress || "");
  const [phoneNumber, setPhoneNumber] = useState(flowData.phoneNumber || "");

  // Thêm state cho các thành phần được chọn
  const [selectedComponents, setSelectedComponents] = useState<
    ComponentOption[]
  >(
    flowData.targetComponentIds
      ? componentOptions.filter((option) =>
          flowData.targetComponentIds?.includes(option.value),
        )
      : [],
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const triggerOptions = [
    { value: "none", label: "Không có" },
    { value: "onClick", label: "Khi nhấn" },
    { value: "onDoubleClick", label: "Khi nhấn đúp" },
  ];

  const actionOptions = [
    { value: "none", label: "Không có" },
    { value: "openPage", label: "Mở trang" },
    { value: "sendEmail", label: "Gửi email" },
    { value: "makeCall", label: "Gọi điện" },
    { value: "hide", label: "Ẩn thành phần" }, // Thêm tùy chọn hide
    { value: "show", label: "Hiện thành phần" }, // Thêm tùy chọn show
  ];

  // Xử lý click ngoài dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Cập nhật dữ liệu flow khi các trạng thái thay đổi
  useEffect(() => {
    updateData({
      triggerType,
      actionType,
      pageId:
        urlOption === "selectPage" && selectedPage
          ? selectedPage.id
          : undefined,
      url: urlOption === "customUrl" ? customUrl : "",
      openInNewTab,
      emailAddress,
      phoneNumber,
      targetComponentIds: selectedComponents
        ? selectedComponents.map((component) => component.value)
        : [],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    triggerType,
    actionType,
    selectedPage,
    customUrl,
    openInNewTab,
    emailAddress,
    phoneNumber,
    urlOption,
    selectedComponents, // Thêm selectedComponents vào dependency
  ]);

  const filteredPages = pageOptions.filter(
    (page) =>
      page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (page.keywords ?? "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Trình xử lý khi triggerType thay đổi
  const handleTriggerTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newTriggerType = e.target.value as FlowTriggerType;
    setTriggerType(newTriggerType);
    if (newTriggerType === "none") {
      // Reset các trạng thái liên quan khi triggerType là "none"
      setActionType("none");
      setSelectedPage(null);
      setCustomUrl("");
      setOpenInNewTab(false);
      setEmailAddress("");
      setPhoneNumber("");
      setUrlOption("selectPage");
      setSelectedComponents([]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Kiểu kích hoạt */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu kích hoạt
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={triggerType}
          onChange={handleTriggerTypeChange} // Sử dụng trình xử lý riêng
        >
          {triggerOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {/* Kiểu hành động */}
      {triggerType !== "none" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Hành động
          </label>
          <select
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={actionType}
            onChange={(e) => setActionType(e.target.value as FlowActionType)}
          >
            {actionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {/* Chi tiết hành động */}
      {triggerType !== "none" && (
        <>
          {/* Hành động mở trang */}
          {actionType === "openPage" && (
            <div className="space-y-4">
              {/* Chọn giữa danh sách trang và URL tùy chỉnh */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Loại URL
                </label>
                <div className="mt-1 flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      className="form-radio h-4 w-4 text-indigo-600"
                      name="urlOption"
                      value="selectPage"
                      checked={urlOption === "selectPage"}
                      onChange={() => setUrlOption("selectPage")}
                    />
                    <span className="ml-2 text-gray-700">
                      Chọn từ danh sách trang
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      className="form-radio h-4 w-4 text-indigo-600"
                      name="urlOption"
                      value="customUrl"
                      checked={urlOption === "customUrl"}
                      onChange={() => setUrlOption("customUrl")}
                    />
                    <span className="ml-2 text-gray-700">URL tùy chỉnh</span>
                  </label>
                </div>
              </div>
              {/* Chọn từ danh sách trang */}
              {urlOption === "selectPage" && (
                <div className="relative" ref={dropdownRef}>
                  <label className="block text-sm font-medium text-gray-700">
                    Chọn trang
                  </label>
                  <input
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Tìm kiếm trang..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsDropdownOpen(true)}
                  />
                  {isDropdownOpen && (
                    <ul className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md max-h-60 overflow-auto shadow-lg">
                      {filteredPages.length > 0 ? (
                        filteredPages.map((page) => (
                          <li
                            key={page.id}
                            className={`px-4 py-2 cursor-pointer hover:bg-indigo-600 hover:text-white ${
                              selectedPage?.id === page.id
                                ? "bg-indigo-100"
                                : ""
                            }`}
                            onClick={() => {
                              setSelectedPage(page);
                              setIsDropdownOpen(false);
                              setSearchTerm(page.title);
                            }}
                          >
                            {page.title}
                          </li>
                        ))
                      ) : (
                        <li className="px-4 py-2 text-gray-500">
                          Không tìm thấy trang
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
              {/* Hiển thị trang đã chọn */}
              {urlOption === "selectPage" && selectedPage && (
                <div className="mt-2 p-2 border border-gray-200 rounded-md bg-gray-50">
                  <p className="text-sm text-gray-700">
                    Đã chọn: <strong>{selectedPage.title}</strong>
                  </p>
                </div>
              )}
              {/* Nhập URL tùy chỉnh */}
              {urlOption === "customUrl" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    URL
                  </label>
                  <input
                    type="text"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>
              )}
              {/* Tùy chọn mở trong tab mới */}
              <div className="mt-2">
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-indigo-600"
                    checked={openInNewTab}
                    onChange={(e) => setOpenInNewTab(e.target.checked)}
                  />
                  <span className="ml-2 text-gray-700">Mở trong tab mới</span>
                </label>
              </div>
            </div>
          )}
          {/* Hành động gửi email */}
          {actionType === "sendEmail" && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Địa chỉ email
              </label>
              <input
                type="email"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="email@example.com"
              />
            </div>
          )}
          {/* Hành động gọi điện */}
          {actionType === "makeCall" && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Số điện thoại
              </label>
              <input
                type="tel"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+84..."
              />
            </div>
          )}
          {/* Hành động ẩn hoặc hiện thành phần */}
          {(actionType === "hide" || actionType === "show") && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Chọn thành phần
              </label>
              <Select
                menuPlacement="auto"
                isMulti
                options={componentOptions}
                value={selectedComponents}
                onChange={(selected) =>
                  setSelectedComponents(selected as ComponentOption[])
                }
                className="mt-1"
                placeholder="Chọn các thành phần..."
                menuPortalTarget={document.body} // Thêm menuPortalTarget để đảm bảo dropdown hiển thị bên ngoài các phần tử khác
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }), // Thiết lập z-index cao để dropdown luôn hiển thị trên cùng
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FlowEditor;
