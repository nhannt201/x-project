// Header.tsx
"use client";

import React, { Suspense } from "react";
import Balance from "./Balance";
import Profile from "./Profile";
import BalanceSkeleton from "./BalanceSkeleton";
import ProfileSkeleton from "./ProfileSkeleton";
import { HeaderHomeProps } from "@/types/header";
import Image from "next/image";
import Link from "next/link";

interface HeaderProps {
  userProfile: HeaderHomeProps;
}

const Header: React.FC<HeaderProps> = ({ userProfile }) => {
  return (
    <header className="flex justify-between items-center bg-gray-900 text-white px-3 py-2 relative">
      {/* Tiêu đề và số dư */}
      <div className="flex items-center space-x-6">
        <Link href="/">
          <Image
            src="/images/mini-logo.png"
            alt="Logo UYU"
            width={50}
            height={19}
            className="object-contain"
          />
        </Link>
        {/* Sử dụng Suspense cho Balance */}
        <Suspense fallback={<BalanceSkeleton />}>
          <Balance balance={userProfile.balance} />
        </Suspense>
      </div>

      {/* Nút cài đặt, thông báo và avatar */}
      <div className="flex items-center space-x-3">
        {/* Sử dụng Suspense cho Profile */}
        <Suspense fallback={<ProfileSkeleton />}>
          <Profile userProfile={userProfile} />
        </Suspense>
      </div>
    </header>
  );
};

export default Header;
