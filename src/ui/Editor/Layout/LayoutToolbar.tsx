import React, { useEffect, useMemo, useState } from "react";
import {
  FaCog,
  FaExpand,
  FaSearchPlus,
  FaSearchMinus,
  FaDesktop,
  FaMobileAlt,
  FaSync,
  FaTabletAlt,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { TbSeo, TbZoomReset } from "react-icons/tb";
import { BsFiletypePdf } from "react-icons/bs";
import { IoMdImages } from "react-icons/io";
import { TbClockPlay } from "react-icons/tb";
import Tooltip from "@mui/material/Tooltip";
import { ViewType } from "@/types/editor";
import Link from "next/link";
import { FiExternalLink } from "react-icons/fi";
import TooltipButton from "@/ui/Shared/TooltipButton";
import ModelConfirm from "@/ui/Shared/ModelConfirm";
import SeoCheckPopup from "@/ui/Editor/Modal/SeoCheckPopup";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { useSEOStore } from "@/stores/useSEOStore";
import { useCommonState } from "@/stores/useCommonState";
import PageSettingsDialog from "@/ui/Editor/Modal/PageSetting/PageSettingsDialog";
import FeedbackIconBar from "@/ui/Shared/FeedbackIconBar";
import useComponentsStore from "@/stores/useComponentsStore";
import SupportIconBar from "@/ui/Shared/SupportIconBar";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { useUserContext } from "@/contexts/UserContext";
import { useMessageStore } from "@/stores/useMessageStore";
import { decryptHook } from "@/utils/clientEncryption";
import { sendGTMEvent } from "@next/third-parties/google";
import { useZoomStore } from "@/stores/useZoomStore";
import { useShallow } from "zustand/react/shallow";
import { usePageStore } from "@/stores/usePageStore";
import HintKeysIconBar from "@/ui/Shared/HintKeysIconBar";
import { MdGridOn, MdGridOff } from "react-icons/md";
import { useTour } from "@reactour/tour";
import { previewSteps, zoomSteps } from "@/utils/guideSteps";

interface LayoutToolbarProps {
  onFit: () => void;
  onChangeViewType: (viewType: ViewType) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeView: ViewType;
  isPreview: boolean;
  totalComps: number;
}

export default function LayoutToolbar({
  onFit,
  onChangeViewType,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  activeView,
  isPreview = false,
  totalComps,
}: LayoutToolbarProps) {
  const setShowPopup = useCommonState((state) => state.setShowPopup);
  const isShowPopup = useCommonState((state) => state.isShowPopup);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openSEO, setOpenSEO] = useState(false);
  const [openSettings, setOpenSettings] = useState<boolean>(false);

  const lgComponents = useComponentsStore((state) => state.lgComponents);
  const setSmComponents = useComponentsStore((state) => state.setSmComponents);
  const setXsComponents = useComponentsStore((state) => state.setXsComponents);

  const showMargins = usePageStore((state) => state.showMargins);
  const setShowMargins = usePageStore((state) => state.setShowMargins);

  const showGrids = usePageStore((state) => state.showGrids);
  const setShowGrids = usePageStore((state) => state.setShowGrids);

  const {
    plan: { features },
  } = useUserContext();

  const setMessage = useMessageStore((state) => state.setMessage);

  const { zoom, zoomIn, zoomOut, resetZoom } = useZoomStore(
    useShallow((state) => ({
      zoomIn: state.zoomIn,
      zoomOut: state.zoomOut,
      resetZoom: state.resetZoom,
      zoom: state.zoom,
    })),
  );

  const { setIsOpen, setSteps, setCurrentStep } = useTour();
  useEffect(() => {
    const tourCompleted = localStorage.getItem("tourCompletedZoom");
    if (!tourCompleted && (zoom > 1.2 || zoom < 0.8)) {
      if (setSteps) {
        setSteps(zoomSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedZoom", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, zoom]);

  useEffect(() => {
    if (!isPreview) return;

    const tourCompleted = localStorage.getItem("tourCompletedPreview");
    if (!tourCompleted) {
      if (setSteps) {
        setSteps(previewSteps);
      }
      setCurrentStep(0);
      setIsOpen(true);
      localStorage.setItem("tourCompletedPreview", "true");
    }
  }, [setIsOpen, setSteps, setCurrentStep, isPreview]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isPreview || isShowPopup) return;
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "+":
          case "=":
            zoomIn();
            event.preventDefault();
            break;
          case "-":
            zoomOut();
            event.preventDefault();
            break;
          case "0":
            resetZoom();
            event.preventDefault();
            break;
          case "f":
            if (activeView !== "desktop") return;

            onFit();
            event.preventDefault();
            break;
          case "z":
            if (canUndo) {
              // Kiểm tra khả năng Undo trước khi thực hiện
              onUndo();
              event.preventDefault();
            }
            break;
          case "y":
            if (canRedo) {
              // Kiểm tra khả năng Redo trước khi thực hiện
              onRedo();
              event.preventDefault();
            }
            break;
          default:
            break;
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isPreview || isShowPopup) return;

      if (event.ctrlKey || event.metaKey) {
        if (event.deltaY < 0) {
          zoomIn();
        } else if (event.deltaY > 0) {
          zoomOut();
        }
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [
    zoomIn,
    zoomOut,
    resetZoom,
    onFit,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    isPreview,
    activeView,
  ]);

  const { publicKey } = useUserContext();
  const { data } = useProjectContext();

  const { currentDomain } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const dataSEO = useSEOStore((state) => state.dataSEO);

  const onSyncClick = () => {
    setSmComponents([...lgComponents]);
    setXsComponents([...lgComponents]);
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_sync_desk_to_mobile_tablet_success`,
    });
  };

  const handleSyncClick = () => {
    setOpenConfirm(true);
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_open_sync_desk_to_mobile_tablet`,
    });
  };

  const handleConfirmSync = () => {
    setOpenConfirm(false);
    onSyncClick();
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_confirm_sync_desk_to_mobile_tablet`,
    });
  };

  const handleOpenSetting = () => {
    setOpenSettings(true);
    setShowPopup(true);
    sendGTMEvent({
      event: "toolbar",
      value: `clicked_open_edit_page`,
    });
  };

  const exportPDF = () => {
    const element = document.getElementById("detect-export-media");

    if (element) {
      html2canvas(element).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");

        // Lấy kích thước của canvas
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;

        // Chuyển đổi từ px sang mm (1 px ≈ 0.264583 mm)
        const pdfWidth = imgWidth * 0.264583;
        const pdfHeight = imgHeight * 0.264583;

        // Tạo file PDF với kích thước phù hợp
        const pdf = new jsPDF({
          orientation: pdfWidth > pdfHeight ? "landscape" : "portrait",
          unit: "mm",
          format: [pdfWidth, pdfHeight],
        });

        // Thêm hình ảnh vào PDF
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

        // Lưu file PDF
        pdf.save("exported-page.pdf");

        sendGTMEvent({
          event: "toolbar",
          value: `clicked_export_pdf`,
        });
      });
    }
  };

  const exportPNG = () => {
    // Lấy phần tử DOM cần xuất ra hình ảnh
    const element = document.getElementById("detect-export-media");

    if (element) {
      // Sử dụng html2canvas để chuyển đổi DOM thành canvas
      html2canvas(element, { scale: 2 }).then((canvas) => {
        // Chuyển canvas thành hình ảnh PNG
        const imgData = canvas.toDataURL("image/png");

        // Tạo thẻ <a> để tải hình ảnh xuống
        const link = document.createElement("a");
        link.href = imgData;
        link.download = "exported-page.png";
        link.click();

        sendGTMEvent({
          event: "toolbar",
          value: `clicked_export_png`,
        });
      });
    }
  };

  const formatTotalComps = (value: number) => {
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + "K";
    }
    return value;
  };

  const getDeviceClass = (device: string) =>
    `p-1.5 ${
      activeView === device ? "bg-blue-500" : "bg-gray-600"
    } text-white rounded ${
      activeView === device ? "hover:bg-blue-600" : "hover:bg-gray-500"
    } transition-colors duration-200 flex items-center`;

  return (
    <div className="fixed right-0 flex flex-col items-center bg-gray-800 p-2 w-12 h-screen shadow-lg z-10  overflow-y-auto">
      {/* Toolbar Buttons Section */}
      <div className="flex flex-col space-y-3 items-center">
        {!isPreview && (
          <>
            <span className="text-white text-center text-xs">
              {Math.round(zoom * 100)}%
            </span>

            {/* Zoom Out Button */}
            <TooltipButton
              title="Thu nhỏ (Ctrl/Cmd + - hoặc cuộn xuống)"
              onClick={zoomOut}
              className="step-zoomOut p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Thu nhỏ"
            >
              <FaSearchMinus size={16} />
            </TooltipButton>

            {/* Zoom In Button */}
            <TooltipButton
              title="Phóng to (Ctrl/Cmd + + hoặc cuộn lên)"
              onClick={zoomIn}
              className="step-zoomIn p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Phóng to"
            >
              <FaSearchPlus size={16} />
            </TooltipButton>

            {/* Fit to Page Button */}
            <TooltipButton
              title="Vừa trang (Ctrl/Cmd + F)"
              onClick={onFit}
              disabled={activeView !== "desktop"}
              className={`step-zoomFit p-1.5 text-white rounded transition-colors duration-200 flex items-center ${
                activeView === "desktop"
                  ? "bg-gray-600 hover:bg-gray-500"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              aria-label="Vừa trang"
            >
              <FaExpand size={16} />
            </TooltipButton>

            {/* Reset Button */}
            <TooltipButton
              title="Đặt lại (Ctrl/Cmd + 0)"
              onClick={resetZoom}
              className="step-zoom1 step-zoomReset p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Đặt lại"
            >
              <TbZoomReset size={16} />
            </TooltipButton>

            {/* Divider */}
            <div className="w-full h-px bg-gray-700 my-2"></div>
          </>
        )}

        {/* View Mode Buttons */}
        <Tooltip title="Chế độ Desktop" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("desktop")}
            className={`step-desktop ${getDeviceClass("desktop")}`}
            aria-label="Desktop View"
          >
            <FaDesktop size={16} />
          </button>
        </Tooltip>

        <Tooltip title="Chế độ Tablet" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("tablet")}
            className={`step-tablet ${getDeviceClass("tablet")}`}
            aria-label="Tablet View"
          >
            <FaTabletAlt size={16} />
          </button>
        </Tooltip>

        <Tooltip title="Chế độ Mobile" placement="left" disableInteractive>
          <button
            onClick={() => onChangeViewType("mobile")}
            className={`step-mobile ${getDeviceClass("mobile")}`}
            aria-label="Mobile View"
          >
            <FaMobileAlt size={16} />
          </button>
        </Tooltip>

        {!isPreview && (
          <>
            {/* Nút Sync */}
            <TooltipButton
              title="Đồng bộ dữ liệu từ desktop qua tablet, mobile"
              onClick={handleSyncClick}
              className="step-sync-screen p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
              aria-label="Sync Data"
            >
              <FaSync size={16} className="animate-spin-slow" />
            </TooltipButton>

            <div className="w-full h-px bg-gray-700 my-2"></div>

            <TooltipButton
              title={!showMargins ? "Hiển thị căn lề trang" : "Ẩn căn lề trang"}
              onClick={() => {
                setShowMargins(!showMargins);
                sendGTMEvent({
                  event: "toolbar",
                  value: `clicked_set_${showMargins ? "show" : "hide"}_margins`,
                });
              }}
              className="step-margins p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label={
                !showMargins ? "Hiển thị căn lề trang" : "Ẩn căn lề trang"
              }
            >
              {!showMargins ? <FaEye size={16} /> : <FaEyeSlash size={16} />}
            </TooltipButton>

            <TooltipButton
              title={!showGrids ? "Hiển thị lưới" : "Ẩn lưới"}
              onClick={() => {
                setShowGrids(!showGrids);
                sendGTMEvent({
                  event: "toolbar",
                  value: `clicked_set_${showGrids ? "show" : "hide"}_grids`,
                });
              }}
              className="step-grids p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label={!showGrids ? "Hiển thị lưới" : "Ẩn lưới"}
            >
              {!showGrids ? <MdGridOn size={16} /> : <MdGridOff size={16} />}
            </TooltipButton>

            <TooltipButton
              title="Hẹn giờ chạy"
              onClick={() => {
                setMessage({
                  message:
                    "Tính năng hẹn giờ chạy sẽ sớm ra mắt. Cảm ơn bạn đã tương tác!",
                  shown: true,
                  severity: "info",
                });
                sendGTMEvent({
                  event: "toolbar",
                  value: `clicked_set_time_play`,
                });
              }}
              className="p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center bg-gray-600"
              aria-label="Hẹn giờ chạy"
            >
              <TbClockPlay size={16} />
            </TooltipButton>
          </>
        )}

        {/* Nút Check SEO */}
        <Tooltip title="Kiểm tra SEO" placement="left" disableInteractive>
          <button
            onClick={() => {
              if (!features.seoTools) {
                setMessage({
                  shown: true,
                  message:
                    "Đây là tính nâng trả phí. Vui lòng nâng cấp lên gói cao hơn để sử dụng.",
                  severity: "warning",
                  duration: 4000,
                });
                sendGTMEvent({
                  event: "toolbar",
                  value: `clicked_open_seo_check_on_free`,
                });
                return;
              }
              setOpenSEO(true);
              setShowPopup(true);
              sendGTMEvent({
                event: "toolbar",
                value: `clicked_open_seo_check`,
              });
            }}
            className="p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
            aria-label="Check SEO"
          >
            <TbSeo size={16} />
          </button>
        </Tooltip>

        <div className="w-full h-px bg-gray-700 my-2"></div>

        {isPreview && (
          <>
            <Tooltip
              title="Xuất trang ra PDF"
              placement="left"
              disableInteractive
            >
              <button
                className="step-preview1 p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                aria-label={"Xuất trang ra PDF"}
                onClick={exportPDF}
              >
                <BsFiletypePdf size={16} />
              </button>
            </Tooltip>
            <Tooltip
              title="Xuất trang ra PNG"
              placement="left"
              disableInteractive
            >
              <button
                className="step-preview2 p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
                aria-label={"Xuất trang ra PNG"}
                onClick={exportPNG}
              >
                <IoMdImages size={16} />
              </button>
            </Tooltip>
          </>
        )}

        <FeedbackIconBar />

        <SupportIconBar />

        {!isPreview && <HintKeysIconBar />}
      </div>

      <div className="w-full h-px bg-gray-700 my-2"></div>

      {isPreview ? (
        <Tooltip
          title="Mở trang trong tab mới"
          placement="left"
          disableInteractive
        >
          <Link
            href={
              currentDomain.fullPath.domain || currentDomain.fullPath.subdomain
            }
            target={"_blank"}
            rel="noopener noreferrer"
            className="step-preview3 p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
            aria-label={"Mở trang trong tab mới"}
            onClick={() => {
              sendGTMEvent({
                event: "toolbar",
                value: `clicked_open_page_new_tab`,
              });
            }}
          >
            <FiExternalLink size={16} />
          </Link>
        </Tooltip>
      ) : (
        <div className="flex flex-col space-y-3 items-center">
          <Tooltip title="Cài đặt trang" placement="left" disableInteractive>
            <button
              onClick={handleOpenSetting}
              className="step-page-settings p-1.5 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center"
              aria-label="Settings"
            >
              <FaCog size={16} />
            </button>
          </Tooltip>
          <TooltipButton
            title={`Đã dùng ${totalComps}/${features.componentLimit} thành phần`}
            className="step-total-components p-1.5 text-white rounded hover:bg-gray-500 transition-colors duration-200 flex items-center justify-center bg-gray-600 w-7 h-7"
            aria-label={`Đã dùng ${totalComps} thành phần`}
          >
            <span className="text-white text-center text-xs">
              {formatTotalComps(totalComps)}
            </span>
          </TooltipButton>
        </div>
      )}

      {/* SEO Checker Modal */}
      {openSEO && features.seoTools && (
        <SeoCheckPopup
          onClose={() => {
            setOpenSEO(false);
            setShowPopup(false);
          }}
          {...dataSEO}
          domain={dataSEO.domain}
          activeView={activeView}
        />
      )}

      {/* Confirmation Modal */}
      {openConfirm && (
        <ModelConfirm
          title="Xác nhận đồng bộ"
          content="Hành động này sẽ ghi đè dữ liệu từ desktop qua tablet và mobile.
                Bạn có chắc chắn muốn thực hiện chứ?"
          onCancel={() => {
            setOpenConfirm(false);
          }}
          onConfirm={handleConfirmSync}
        />
      )}

      {!isPreview && (
        <PageSettingsDialog
          open={openSettings}
          onClose={() => {
            setOpenSettings(false);
            setShowPopup(false);
          }}
        />
      )}
    </div>
  );
}
