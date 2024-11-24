"use client";

import React, { useEffect, useState } from "react";
import { LayoutResponsive } from "@/types/layout";
import { Page, PageOption } from "@/types/page";
import "react-resizable/css/styles.css";
import "./style.css";
import "../Editor/Styles/effect.css";

import LayoutPublish from "@/ui/LayoutPublish/LayoutPublish";
import { useCompStateStore } from "@/stores/useCompStateStore";
import { extractCompState } from "@/utils/layoutUtils";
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

const DEFAULT_SM_WIDTH_DETECT = 1024;
const DEFAULT_XS_WIDTH_DETECT = 600;

type PreviewProps = {
  components: string;
  config: PageSettings;
  pageOptions: PageOption[];
  baseCDNUrl: string;
  isNoAds: boolean;
};

const LayoutPublishWrapper: React.FC<PreviewProps> = ({
  components,
  config,
  pageOptions,
  baseCDNUrl,
  isNoAds = false,
}) => {
  const setCompState = useCompStateStore((state) => state.setCompState);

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

  const mainComp = JSON.parse(
    decryptHook(components, "public_domain"),
  ) as LayoutResponsive;

  const currentComponent = mainComp[deviceType] || [];

  useEffect(() => {
    setCompState(extractCompState(currentComponent));
  }, [currentComponent]);

  const layoutWidthByDevice = isMobile
    ? DEFAULT_XS_WIDTH
    : isTablet
      ? DEFAULT_SM_WIDTH
      : DEFAULT_LG_WIDTH;

  // Tính toán tỉ lệ scale dựa trên windowWidth và zoomLevel
  const scale = (windowWidth / layoutWidthByDevice) * zoomLevel;

  const currentComponentEncode = encryptHook(
    JSON.stringify(currentComponent),
    "encode_page",
  );

  return (
    <LayoutPublish
      config={config}
      pageOptions={pageOptions}
      baseCDNUrl={baseCDNUrl}
      scale={scale}
      width={layoutWidthByDevice}
      height={layoutHeight}
      currentComponent={currentComponentEncode}
      isMounted={isMounted}
      isMobile={isMobile}
      isTablet={isTablet}
      isNoAds={isNoAds}
    />
  );
};

export default LayoutPublishWrapper;
