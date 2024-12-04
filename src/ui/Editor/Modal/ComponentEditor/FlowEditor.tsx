// FlowEditor.tsx
import React, { useState } from "react";
import Select from "react-select";
import { EditorComponentProps } from "@/types/editor";
import {
  FlowActionType,
  FlowTriggerType,
  FlowType,
  FlowAction,
} from "@/types/layout";
import { PageOption } from "@/types/page";
import { useCompSectionStore } from "@/stores/useCompSectionStore";
import { convertSectionIdsToOptions } from "@/utils/layoutUtils";

interface ComponentOption {
  value: string;
  label: string;
}

interface FlowActionOption {
  value: FlowActionType;
  label: string;
}

interface FlowEditorProps {
  pageOptions: PageOption[];
  componentOptions: ComponentOption[];
}

// Hàm type guard để kiểm tra FlowActionType
function isFlowActionType(value: string): value is FlowActionType {
  return [
    "none",
    "openPage",
    "sendEmail",
    "makeCall",
    "hide",
    "show",
    "goSection", // Đảm bảo rằng 'goSection' được kiểm tra
  ].includes(value);
}

const FlowEditor: React.FC<EditorComponentProps & FlowEditorProps> = ({
  pageOptions,
  componentOptions,
  data,
  updateData,
}) => {
  const flowData = data as FlowType;

  // Định nghĩa một hành động mặc định
  const defaultAction: FlowAction = {
    actionType: "none",
    urlOption: "selectPage",
  };

  const sectionIds = useCompSectionStore((state) => state.sectionIds);
  const sectionOptions = convertSectionIdsToOptions(sectionIds);

  // Khởi tạo trạng thái từ props.data
  const [triggerType, setTriggerType] = useState<FlowTriggerType>(
    flowData.triggerType || "none",
  );

  const [actions, setActions] = useState<FlowAction[]>(
    flowData.actions && flowData.actions.length > 0
      ? flowData.actions
      : [defaultAction],
  );

  const triggerOptions = [
    { value: "none", label: "Không có" },
    { value: "onClick", label: "Khi nhấn" },
    { value: "onDoubleClick", label: "Khi nhấn đúp" },
    { value: "onHover", label: "Khi di chuột vào" },
    { value: "onLeave", label: "Khi di chuột ra" },
  ];

  const allActionOptions: FlowActionOption[] = [
    { value: "none", label: "Không có" },
    { value: "openPage", label: "Mở trang" },
    { value: "sendEmail", label: "Gửi email" },
    { value: "makeCall", label: "Gọi điện" },
    { value: "hide", label: "Ẩn thành phần" },
    { value: "show", label: "Hiện thành phần" },
    { value: "goSection", label: "Di chuyển đến khu vực" }, // Đảm bảo rằng 'goSection' có trong danh sách
  ];

  // Trình xử lý khi triggerType thay đổi
  const handleTriggerTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newTriggerType = e.target.value as FlowTriggerType;
    setTriggerType(newTriggerType);
    if (newTriggerType === "none") {
      const newActions = [defaultAction];
      setActions(newActions);
      updateData({
        triggerType: newTriggerType,
        actions: newActions,
      });
    } else {
      updateData({
        triggerType: newTriggerType,
        actions: actions,
      });
    }
  };

  // Thêm hành động mới
  const addAction = () => {
    const newActions = [...actions, defaultAction];
    setActions(newActions);
    updateData({
      triggerType: triggerType,
      actions: newActions,
    });
  };

  // Xóa một hành động
  const removeAction = (index: number) => {
    const newActions = actions.filter((_, i) => i !== index);
    setActions(newActions);
    updateData({
      triggerType: triggerType,
      actions: newActions,
    });
  };

  // Xử lý thay đổi hành động
  const handleActionChange = (index: number, newAction: FlowAction) => {
    const newActions = actions.map((action, i) =>
      i === index ? newAction : action,
    );
    setActions(newActions);
    updateData({
      triggerType: triggerType,
      actions: newActions,
    });
  };

  // Tính toán các hành động đã được chọn để tránh trùng lặp
  const selectedActionTypes = actions
    .map((action) => action.actionType)
    .filter((at): at is FlowActionType => at !== undefined && at !== "none");

  // Kiểm tra xem đã chọn tất cả hành động hay chưa
  const availableActionsForNew = allActionOptions.filter(
    (option) =>
      !selectedActionTypes.includes(option.value) && option.value !== "none",
  );

  const shouldHideAddActionButton = availableActionsForNew.length === 0;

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
          onChange={handleTriggerTypeChange}
        >
          {triggerOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Hỗ trợ nhiều hành động */}
      {triggerType !== "none" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Hành động
          </label>
          {actions.map((action, index) => (
            <div
              key={index}
              className="mb-4 p-4 border border-gray-200 rounded-md"
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">Hành động {index + 1}</span>
                {index > 0 && (
                  <button
                    type="button"
                    className="text-red-500 hover:text-red-700"
                    onClick={() => removeAction(index)}
                  >
                    Xóa
                  </button>
                )}
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700">
                  Chọn hành động
                </label>
                <select
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  value={action.actionType}
                  onChange={(e) => {
                    const selectedType = e.target.value;
                    if (isFlowActionType(selectedType)) {
                      const updatedAction: FlowAction = {
                        ...action,
                        actionType: selectedType,
                      };

                      if (selectedType !== "openPage") {
                        updatedAction.pageId = undefined;
                        updatedAction.url = undefined;
                        updatedAction.openInNewTab = undefined;
                        updatedAction.urlOption = undefined;
                      }
                      if (selectedType !== "sendEmail") {
                        updatedAction.emailAddress = undefined;
                      }
                      if (selectedType !== "makeCall") {
                        updatedAction.phoneNumber = undefined;
                      }
                      if (selectedType !== "hide" && selectedType !== "show") {
                        updatedAction.targetComponentIds = undefined;
                      }
                      if (selectedType === "openPage") {
                        updatedAction.urlOption = "selectPage";
                      }
                      if (selectedType !== "goSection") {
                        updatedAction.sectionId = undefined;
                      }

                      handleActionChange(index, updatedAction);
                    }
                  }}
                >
                  {allActionOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      disabled={
                        selectedActionTypes.includes(option.value) &&
                        option.value !== action.actionType
                      }
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chi tiết hành động */}
              {action.actionType === "openPage" && (
                <div className="space-y-4 mt-2">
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
                          name={`urlOption-${index}`}
                          value="selectPage"
                          checked={action.urlOption === "selectPage"}
                          onChange={() => {
                            handleActionChange(index, {
                              ...action,
                              urlOption: "selectPage",
                              url: undefined,
                              pageId: undefined,
                            });
                          }}
                        />
                        <span className="ml-2 text-gray-700">
                          Chọn từ danh sách trang
                        </span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          className="form-radio h-4 w-4 text-indigo-600"
                          name={`urlOption-${index}`}
                          value="customUrl"
                          checked={action.urlOption === "customUrl"}
                          onChange={() => {
                            handleActionChange(index, {
                              ...action,
                              urlOption: "customUrl",
                              pageId: undefined,
                            });
                          }}
                        />
                        <span className="ml-2 text-gray-700">
                          URL tùy chỉnh
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Chọn từ danh sách trang (sử dụng react-select) */}
                  {action.urlOption === "selectPage" && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700">
                        Chọn trang
                      </label>
                      <Select
                        options={pageOptions.map((page) => ({
                          value: page.id,
                          label: page.title,
                        }))}
                        value={
                          action.pageId
                            ? {
                                value: action.pageId,
                                label: pageOptions.find(
                                  (page) => page.id === action.pageId,
                                )?.title,
                              }
                            : null
                        }
                        onChange={(selectedOption) => {
                          if (selectedOption) {
                            handleActionChange(index, {
                              ...action,
                              pageId: selectedOption.value,
                            });
                          }
                        }}
                        placeholder="Chọn một trang..."
                      />
                    </div>
                  )}

                  {/* Nhập URL tùy chỉnh */}
                  {action.urlOption === "customUrl" && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700">
                        URL
                      </label>
                      <input
                        type="text"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        value={action.url || ""}
                        onChange={(e) =>
                          handleActionChange(index, {
                            ...action,
                            url: e.target.value,
                          })
                        }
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
                        checked={action.openInNewTab || false}
                        onChange={(e) =>
                          handleActionChange(index, {
                            ...action,
                            openInNewTab: e.target.checked,
                          })
                        }
                      />
                      <span className="ml-2 text-gray-700">
                        Mở trong tab mới
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Chi tiết hành động "Gửi email" */}
              {action.actionType === "sendEmail" && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Địa chỉ email
                  </label>
                  <input
                    type="email"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    value={action.emailAddress || ""}
                    onChange={(e) =>
                      handleActionChange(index, {
                        ...action,
                        emailAddress: e.target.value,
                      })
                    }
                    placeholder="email@example.com"
                  />
                </div>
              )}

              {/* Chi tiết hành động "Gọi điện" */}
              {action.actionType === "makeCall" && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    value={action.phoneNumber || ""}
                    onChange={(e) =>
                      handleActionChange(index, {
                        ...action,
                        phoneNumber: e.target.value,
                      })
                    }
                    placeholder="123-456-7890"
                  />
                </div>
              )}

              {/* Chi tiết hành động "Ẩn/Hiện thành phần" */}
              {(action.actionType === "hide" ||
                action.actionType === "show") && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Chọn thành phần để{" "}
                    {action.actionType === "hide" ? "ẩn" : "hiện"}
                  </label>
                  <Select
                    menuPlacement="auto"
                    isMulti
                    options={componentOptions}
                    value={componentOptions.filter((opt) =>
                      action.targetComponentIds?.includes(opt.value),
                    )}
                    onChange={(selected) => {
                      const selectedValues = selected as ComponentOption[];
                      handleActionChange(index, {
                        ...action,
                        targetComponentIds: selectedValues.map(
                          (opt) => opt.value,
                        ),
                      });
                    }}
                    className="mt-1"
                    placeholder="Chọn các thành phần..."
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    }}
                  />
                </div>
              )}

              {/* **Bổ sung UI cho hành động "goSection"** */}
              {action.actionType === "goSection" && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Chọn khu vực
                  </label>
                  <Select
                    options={sectionOptions}
                    value={
                      action.sectionId
                        ? sectionOptions.find(
                            (section) => section.value === action.sectionId,
                          )
                        : null
                    }
                    onChange={(selectedOption) => {
                      if (selectedOption) {
                        handleActionChange(index, {
                          ...action,
                          sectionId: selectedOption.value,
                        });
                      }
                    }}
                    placeholder="Chọn một khu vực..."
                  />
                </div>
              )}
            </div>
          ))}

          {/* Nút thêm hành động */}
          {!shouldHideAddActionButton && (
            <button
              type="button"
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              onClick={addAction}
            >
              Thêm hành động
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FlowEditor;
