"use client";

import { HeaderHomeProps } from "@/types/header";

import MessageWrapper from "@/ui/MessageWrapper";
import { DEFAULT_FREE_PLAN } from "@/utils/constant";
import { BaseUserType, UserContext } from "@/contexts/UserContext";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import ErrorUI from "@/ui/ErrorUI";
import { useCommonState } from "@/stores/useCommonState";
import { useEffect } from "react";
import { useStorageStore } from "@/stores/useStorageStore";
import { kbToMB } from "@/utils/commonUltils";
import { Template } from "@/types/template";
import { TourProvider } from "@reactour/tour";
import { homeSteps } from "@/utils/guideSteps";

export default function HomeLayoutWrapper({
  userProfile,
  projectStorage = 0,
  templates,
  children,
}: {
  userProfile: HeaderHomeProps;
  projectStorage: number;
  templates: Template[];
  children: React.ReactNode;
}) {
  const setPopup = useCommonState((state) => state.setShowPopup);
  const setTotalMediaSize = useStorageStore((state) => state.setTotalMediaSize);
  const setProjectStorage = useStorageStore((state) => state.setProjectStorage);

  const {
    total_media_sizes = 0,
    publicKey,
    name = "Khách hàng mới",
    start_plan_date,
    expiration_date,
    email = "guest@uyu.vn",
    balance = 0,
    plan_upgrade = DEFAULT_FREE_PLAN,
    id: userId = -1,
  } = userProfile;

  useEffect(() => {
    setTotalMediaSize(total_media_sizes);
  }, [total_media_sizes]);

  useEffect(() => {
    setProjectStorage(projectStorage);
  }, [projectStorage]);

  const mediaStorageMB = kbToMB(total_media_sizes); // Lưu trữ Media (MB)
  const projectStorageMB = kbToMB(projectStorage); // Lưu trữ Dự án (MB)
  const usedStorageMB = mediaStorageMB + projectStorageMB; // Tổng đã sử dụng (MB)

  const { features } = plan_upgrade || DEFAULT_FREE_PLAN;
  const isMaxStorage = usedStorageMB > features.storage;
  const defaultUser: BaseUserType = {
    balance,
    plan: plan_upgrade || DEFAULT_FREE_PLAN,
    expiration_date: expiration_date || new Date().toISOString(),
    userId,
    name,
    email,
    start_plan_date: start_plan_date || new Date().toISOString(),
    isMaxStorage,
    publicKey,
    templates,
  };

  useEffect(() => {
    if (isMaxStorage) {
      setPopup(true);
    }
  }, [isMaxStorage]);

  return (
    <UserContext.Provider value={defaultUser}>
      <ErrorBoundary errorComponent={ErrorUI}>
        <TourProvider
          steps={homeSteps}
          padding={{
            mask: 10,
            popover: [10, 10, 10, 10],
          }}
          disableInteraction={true}
          showBadge={false}
          // showCloseButton={false}
          showPrevNextButtons={true}
          showDots={false}
        >
          <MessageWrapper>{children}</MessageWrapper>
        </TourProvider>
      </ErrorBoundary>
    </UserContext.Provider>
  );
}
