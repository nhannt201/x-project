"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaProjectDiagram, FaCog, FaHistory, FaBoxOpen } from "react-icons/fa";
import { MdPayments } from "react-icons/md";

import { sendGTMEvent } from "@next/third-parties/google";

import Tooltip from "@mui/material/Tooltip";

const SidebarLeft: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Dự án web",
      icon: <FaProjectDiagram />,
      href: "/projects",
      comingSoon: false,
      step: "step-project",
    },
    {
      name: "Nâng cấp dịch vụ",
      icon: <FaBoxOpen />,
      href: "/upgrades",
      comingSoon: false,
      step: "step-upgrades",
    },
    {
      name: "Lịch sử giao dịch",
      icon: <FaHistory />,
      href: "/history",
      comingSoon: false,
      step: "step-history",
    },
    {
      name: "Nạp tiền",
      icon: <MdPayments />,
      href: "/payment",
      comingSoon: false,
      step: "step-payment",
    },
    {
      name: "Thiết lập tài khoản",
      icon: <FaCog />,
      href: "/account",
      comingSoon: false,
      step: "step-account",
    },
  ];

  return (
    <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
      {navItems.map((item) => (
        <Tooltip
          key={item.href}
          title={item.comingSoon ? `${item.name} (Coming Soon)` : item.name}
          placement="right"
        >
          <div className={`relative ${item.step}`}>
            <Link
              href={item.comingSoon ? "#" : item.href}
              className={`p-1.5 rounded flex items-center justify-center ${
                pathname === item.href
                  ? "bg-blue-500 text-white"
                  : item.comingSoon
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-gray-700 text-white hover:bg-gray-600"
              }`}
              aria-label={item.name}
              prefetch
              onClick={() =>
                sendGTMEvent({ event: "btnSidebarLeftHome", value: item.name })
              }
            >
              {item.icon}
            </Link>
          </div>
        </Tooltip>
      ))}
    </div>
  );
};

export default SidebarLeft;
