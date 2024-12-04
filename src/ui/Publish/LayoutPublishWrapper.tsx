"use client";

import React, { useEffect, useState } from "react";
import { LayoutResponsive } from "@/types/layout";
import { PageOption } from "@/types/page";

import LayoutPublish from "@/ui/Publish/LayoutPublish";
import { useCompStateStore } from "@/stores/useCompStateStore";
import { extractCompState, extractSectionIds } from "@/utils/layoutUtils";
import {
  DEFAULT_LG_WIDTH,
  DEFAULT_PAGE_CONFIG,
  DEFAULT_SM_WIDTH,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";
import useWindowSize from "@/hooks/useWindowSize";
import useMediaQuery from "@mui/material/useMediaQuery";
import { PageSettings } from "@/types/settings";
import { decryptHook, encryptHook } from "@/utils/clientEncryption";
import { useGroupItemStore } from "@/stores/useGroupItemStore";
import { useCompSectionStore } from "@/stores/useCompSectionStore";

const DEFAULT_SM_WIDTH_DETECT = 1024;
const DEFAULT_XS_WIDTH_DETECT = 600;

type InputPreviewProps = {
  components: LayoutResponsive;
  config: PageSettings;
  pageOptions: PageOption[];
  baseCDNUrl: string;
  isNoAds: boolean;
  projectId: number;
};

const LayoutPublishWrapper = ({ value }: { value: string }) => {
  const setCompState = useCompStateStore((state) => state.setCompState);
  const setSectionIds = useCompSectionStore((state) => state.setSectionIds);

  const { components, config, pageOptions, baseCDNUrl, isNoAds, projectId } =
    JSON.parse(decryptHook(value, "public_domain")) as InputPreviewProps;

  const setLayoutWidth = useGroupItemStore((state) => state.setLayoutWidth);

  const {
    heightDesktop = DEFAULT_PAGE_CONFIG.heightDesktop,
    heightTablet = DEFAULT_PAGE_CONFIG.heightTablet,
    heightMobile = DEFAULT_PAGE_CONFIG.heightMobile,
  } = config;

  // State để xác định khi nào component đã mount
  const [isMounted, setIsMounted] = useState(false);

  // Sử dụng hook đã cập nhật để lấy kích thước cửa sổ và devicePixelRatio
  const { width: windowWidth = DEFAULT_LG_WIDTH, devicePixelRatio } =
    useWindowSize();

  // State để lưu devicePixelRatio ban đầu
  const [initialDevicePixelRatio, setInitialDevicePixelRatio] = useState(1);

  useEffect(() => {
    setIsMounted(true);
    setInitialDevicePixelRatio(window.devicePixelRatio);
  }, []);

  // Tính toán tỉ lệ zoom dựa trên devicePixelRatio
  const zoomLevel = devicePixelRatio / initialDevicePixelRatio;

  // Sử dụng useMediaQuery với noSsr để tránh lỗi hydration
  const isMobile = useMediaQuery(`(max-width:${DEFAULT_XS_WIDTH_DETECT}px)`, {
    noSsr: true,
  });
  const isTablet =
    useMediaQuery(`(max-width:${DEFAULT_SM_WIDTH_DETECT}px)`, {
      noSsr: true,
    }) && !isMobile;

  const layoutHeight: number = isMobile
    ? heightMobile
    : isTablet
      ? heightTablet
      : heightDesktop;

  const deviceType = isMobile ? "xs" : isTablet ? "sm" : "lg";

  const currentComponent = components[deviceType] || [];

  useEffect(() => {
    setCompState(extractCompState(currentComponent));
    setSectionIds(extractSectionIds(currentComponent));
  }, [currentComponent]);

  const layoutWidthByDevice = isMobile
    ? DEFAULT_XS_WIDTH
    : isTablet
      ? DEFAULT_SM_WIDTH
      : DEFAULT_LG_WIDTH;

  useEffect(() => {
    setLayoutWidth(layoutWidthByDevice);
  }, [layoutWidthByDevice]);

  // Tính toán tỉ lệ scale dựa trên windowWidth và zoomLevel
  const scale = (windowWidth / layoutWidthByDevice) * zoomLevel;

  const data = {
    config,
    pageOptions,
    baseCDNUrl,
    scale,
    width: layoutWidthByDevice,
    height: layoutHeight,
    currentComponent,
    isMounted,
    isMobile,
    isTablet,
    isNoAds,
    projectId,
  };

  const currentComponentEncode = encryptHook(
    JSON.stringify(data),
    "encode_page",
  );

  return <LayoutPublish data={currentComponentEncode} />;
};

export default LayoutPublishWrapper;
