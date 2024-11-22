"use client";

import { HeaderHomeProps } from "@/types/header";

import MessageWrapper from "@/ui/MessageWrapper";
import { DEFAULT_FREE_PLAN } from "@/utils/constant";
import { BaseUserType, UserContext } from "@/contexts/UserContext";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import ErrorUI from "@/ui/ErrorUI";
import { useCommonState } from "@/stores/useCommonState";
import { useEffect } from "react";

export default function HomeLayoutWrapper({
  userProfile,
  projectStorage = 0,
  children,
}: {
  userProfile: HeaderHomeProps;
  projectStorage: number;
  children: React.ReactNode;
}) {
  const setPopup = useCommonState((state) => state.setShowPopup);
  const kbToMB = (kb: number): number => kb / 1000;

  const mediaStorageMB = kbToMB(userProfile.total_media_sizes || 0); // Lưu trữ Media (MB)
  const projectStorageMB = kbToMB(projectStorage); // Lưu trữ Dự án (MB)
  const usedStorageMB = mediaStorageMB + projectStorageMB; // Tổng đã sử dụng (MB)

  const isMaxStorage =
    usedStorageMB > userProfile.plan_upgrade.features.storage;
  const defaultUser: BaseUserType = {
    balance: userProfile.balance ?? 0,
    plan: userProfile.plan_upgrade ?? DEFAULT_FREE_PLAN,
    expiration_date: userProfile.expiration_date || new Date().toISOString(),
    userId: userProfile.id ?? -1,
    name: userProfile.name ?? "Khách hàng mới",
    email: userProfile.email ?? "guest@uyu.vn",
    start_plan_date: userProfile.start_plan_date || new Date().toISOString(),
    total_media_sizes: userProfile.total_media_sizes || 0,
    projectStorage,
    isMaxStorage,
  };

  useEffect(() => {
    if (isMaxStorage) {
      setPopup(true);
    }
  }, [isMaxStorage]);

  return (
    <UserContext.Provider value={defaultUser}>
      <ErrorBoundary errorComponent={ErrorUI}>
        <MessageWrapper>{children}</MessageWrapper>
      </ErrorBoundary>
    </UserContext.Provider>
  );
}
