import { ComponentType } from "@/types/layout";
import React, { useEffect, useState } from "react";

interface FlowEditorProps {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
}

const FlowEditor: React.FC<FlowEditorProps> = ({
  component,
  editComponent,
}) => {
  const [triggerType, setTriggerType] = useState(
    component.triggerType || "none",
  );
  const [actionType, setActionType] = useState(component.actionType || "none");

  const [url, setUrl] = useState(component.url || "");
  const [openInNewTab, setOpenInNewTab] = useState(
    component.openInNewTab || false,
  );
  const [emailAddress, setEmailAddress] = useState(
    component.emailAddress || "",
  );
  const [phoneNumber, setPhoneNumber] = useState(component.phoneNumber || "");

  const triggerOptions = [
    { value: "none", label: "Không có" },
    { value: "onClick", label: "Khi nhấn" },
    { value: "onDoubleClick", label: "Double click" },
  ];

  const actionOptions = [
    { value: "none", label: "Không có" },
    { value: "openPage", label: "Mở trang" },
    { value: "sendEmail", label: "Gửi email" },
    { value: "makeCall", label: "Gọi điện" },
  ];

  useEffect(() => {
    if (triggerType === "none") {
      setActionType("none");
      setUrl("");
      setOpenInNewTab(false);
      setEmailAddress("");
      setPhoneNumber("");
    }
    editComponent({
      triggerType,
      actionType,
      url,
      openInNewTab,
      emailAddress,
      phoneNumber,
    });
  }, [triggerType, actionType, url, openInNewTab, emailAddress, phoneNumber]);

  return (
    <div className="space-y-4">
      {/* Trigger Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kiểu kích hoạt
        </label>
        <select
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          value={triggerType}
          onChange={(e) => setTriggerType(e.target.value)}
        >
          {triggerOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {/* Action Type */}
      {triggerType !== "none" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Hành động
          </label>
          <select
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={actionType}
            onChange={(e) => setActionType(e.target.value)}
          >
            {actionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {/* Action Details */}
      {triggerType !== "none" && actionType === "openPage" && (
        <div>
          <label className="block text-sm font-medium text-gray-700">URL</label>
          <input
            type="text"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
          />
          <div className="mt-2">
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                className="form-checkbox"
                checked={openInNewTab}
                onChange={(e) => setOpenInNewTab(e.target.checked)}
              />
              <span className="ml-2 text-sm text-gray-700">
                Mở trong tab mới
              </span>
            </label>
          </div>
        </div>
      )}
      {triggerType !== "none" && actionType === "sendEmail" && (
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
      {triggerType !== "none" && actionType === "makeCall" && (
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
    </div>
  );
};

export default FlowEditor;
