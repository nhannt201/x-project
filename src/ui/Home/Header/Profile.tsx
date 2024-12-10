"use client";

import React from "react";
import { FaBell, FaCog, FaSignOutAlt, FaArrowUp } from "react-icons/fa";
import Tooltip from "@mui/material/Tooltip";
import { logoutUser } from "@/actions/logoutActions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { DEFAULT_FREE_PLAN } from "@/utils/constant";
import { useUserContext } from "@/contexts/UserContext";
import { sendGTMEvent } from "@next/third-parties/google";
import { HiQuestionMarkCircle } from "react-icons/hi";
import { useTour } from "@reactour/tour";
import { homeSteps } from "@/utils/guideSteps";

const Profile: React.FC = () => {
  const { plan, name, email } = useUserContext();
  const { setIsOpen, setCurrentStep, setSteps } = useTour();

  const notifications = [] as { id: string | number; message: string }[] | [];

  const [isAvatarPopoverOpen, setIsAvatarPopoverOpen] = React.useState(false);
  const [isNotificationPopoverOpen, setIsNotificationPopoverOpen] =
    React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  const subscriptionPlan = `Gói ${plan?.name || DEFAULT_FREE_PLAN.name}`;
  const avatarUrl = "";
  const avatarLetter = (name || email).charAt(0).toUpperCase();

  const avatarRef = React.useRef<HTMLButtonElement>(null);
  const avatarPopoverRef = React.useRef<HTMLDivElement>(null);
  const notificationRef = React.useRef<HTMLButtonElement>(null);
  const notificationPopoverRef = React.useRef<HTMLDivElement>(null);

  const handleClickOutside = (event: MouseEvent) => {
    if (
      isAvatarPopoverOpen &&
      avatarPopoverRef.current &&
      !avatarPopoverRef.current.contains(event.target as Node) &&
      avatarRef.current &&
      !avatarRef.current.contains(event.target as Node)
    ) {
      setIsAvatarPopoverOpen(false);
    }

    if (
      isNotificationPopoverOpen &&
      notificationPopoverRef.current &&
      !notificationPopoverRef.current.contains(event.target as Node) &&
      notificationRef.current &&
      !notificationRef.current.contains(event.target as Node)
    ) {
      setIsNotificationPopoverOpen(false);
    }
  };

  React.useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAvatarPopoverOpen, isNotificationPopoverOpen]);

  const handleLogout = async () => {
    localStorage.clear();

    setIsLoading(true);
    sendGTMEvent({
      event: "btnLogout",
      value: `clicked_logout_on_header`,
    });
    await logoutUser();
    setIsLoading(false);
    router.push("/login"); // Điều hướng sau khi đăng xuất
  };

  // Hàm rút ngắn văn bản
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Thêm useEffect để kiểm tra và lưu trạng thái tour
  React.useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompleted");
    if (!tourCompleted) {
      // Nếu chưa lưu trạng thái, gọi các hàm hướng dẫn
      if (setSteps) {
        setSteps(homeSteps);
      }
      setIsOpen(true);
      setCurrentStep(0);
      // Lưu trạng thái vào localStorage
      localStorage.setItem("tourCompleted", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep]);

  return (
    <div className="flex items-center space-x-3">
      <div className="relative">
        <Tooltip title="Hướng dẫn sử dụng" disableInteractive={true}>
          <button
            onClick={() => {
              if (setSteps) {
                setSteps(homeSteps);
              }
              setIsOpen(true);
              setCurrentStep(0);
              sendGTMEvent({
                event: "btnGuide",
                value: `clicked_open_guide_on_header`,
              });
            }}
            className="relative focus:outline-none"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded bg-gray-700 hover:bg-gray-600">
              <HiQuestionMarkCircle size={16} />
            </div>
          </button>
        </Tooltip>
      </div>

      {/* Nút cài đặt */}
      <Link
        href="/account"
        className="focus:outline-none"
        prefetch
        onClick={() => {
          sendGTMEvent({
            event: "btnAccount",
            value: `clicked_setting_account_on_header`,
          });
        }}
      >
        <div
          className={`flex items-center justify-center w-7 h-7 rounded bg-gray-700 hover:bg-gray-600`}
        >
          <FaCog size={16} />
        </div>
      </Link>

      {/* Nút thông báo */}
      <div className="relative">
        <button
          ref={notificationRef}
          onClick={() => {
            setIsNotificationPopoverOpen(!isNotificationPopoverOpen);
            sendGTMEvent({
              event: "btnNotify",
              value: `clicked_open_notify_on_header`,
            });
          }}
          className="relative focus:outline-none"
        >
          <div className="flex items-center justify-center w-7 h-7 rounded bg-gray-700 hover:bg-gray-600">
            <FaBell size={16} />
          </div>
          {/* Huy hiệu thông báo */}
          {notifications.length > 0 && (
            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
              {notifications.length}
            </span>
          )}
        </button>

        {/* Popover thông báo */}
        {isNotificationPopoverOpen && (
          <div
            ref={notificationPopoverRef}
            className="absolute right-0 mt-2 w-72 bg-white text-black rounded shadow-lg z-50"
          >
            <div className="p-3 border-b">
              <p className="font-semibold">Thông báo</p>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-3 border-b hover:bg-gray-100"
                  >
                    <p className="text-sm">{notification.message}</p>
                  </div>
                ))
              ) : (
                <div className="p-3">
                  <p className="text-sm text-gray-500">
                    Không có thông báo mới.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Avatar người dùng */}
      <div className="relative">
        <button
          ref={avatarRef}
          onClick={() => {
            setIsAvatarPopoverOpen(!isAvatarPopoverOpen);
            sendGTMEvent({
              event: "btnAvatar",
              value: `clicked_open_avatar_on_header`,
            });
          }}
          className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center focus:outline-none hover:bg-blue-600"
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt="Avatar"
              className="w-full h-full rounded-full"
              width={30}
              height={30}
            />
          ) : (
            <span className="text-white font-bold text-sm">{avatarLetter}</span>
          )}
        </button>

        {/* Popover avatar */}
        {isAvatarPopoverOpen && (
          <div
            ref={avatarPopoverRef}
            className="absolute right-0 mt-2 w-64 bg-white text-black rounded shadow-lg z-50 p-4"
          >
            {/* Sắp xếp lại layout: Avatar trên, tên và email dưới */}
            <div className="flex flex-col items-center border-b pb-4">
              {/* Avatar lớn hơn */}
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-3">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-full h-full rounded-full"
                    width={30}
                    height={30}
                  />
                ) : (
                  <span className="text-white font-bold text-2xl">
                    {avatarLetter}
                  </span>
                )}
              </div>
              {/* Sử dụng Tooltip để hiển thị đầy đủ tên và email khi quá dài */}
              <Tooltip title={name} arrow disableInteractive>
                <p className="font-semibold text-center w-full">
                  {truncateText(name, 25)}
                </p>
              </Tooltip>
              <Tooltip title={email} arrow disableInteractive>
                <p className="text-sm text-gray-500 text-center w-full">
                  {truncateText(email, 25)}
                </p>
              </Tooltip>
            </div>
            <div className="p-4 border-b">
              <p className="text-sm">Gói đăng ký:</p>
              <p className="text-sm font-semibold text-blue-500">
                {subscriptionPlan}
              </p>
            </div>
            <div className="p-1">
              <button
                onClick={() => {
                  sendGTMEvent({
                    event: "btnUpgrade",
                    value: `clicked_upgrade_on_header`,
                  });
                  router.push("/upgrades");
                }}
                className="flex items-center w-full px-3 py-2 text-sm hover:bg-gray-100 rounded"
              >
                <FaArrowUp className="mr-2" size={16} />
                <span>Nâng cấp</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-3 py-2 text-sm text-red-500 hover:bg-gray-100 rounded"
                disabled={isLoading} // Vô hiệu hóa nút khi đang tải
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FaSignOutAlt className="mr-2" size={16} />
                    <span>Đăng xuất</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
