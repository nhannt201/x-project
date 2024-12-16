import React, { useMemo } from "react";
import { ComponentType, EffectType } from "@/types/layout";
import TextRenderer from "./Renders/TextRenderer";
import ButtonRenderer from "./Renders/ButtonRenderer";
import ShapeRenderer from "./Renders/ShapeRenderer";
import ImageRenderer from "./Renders/ImageRenderer";
import VideoRenderer from "./Renders/VideoRenderer";
import LineRenderer from "./Renders/LineRenderer";
import AudioRenderer from "./Renders/AudioRenderer";
import {
  DEFAULT_COLS,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_STEP_SCALE,
} from "@/utils/constant";
import AnimatedFlowRender from "./AnimatedFlowRender";
import { PageOption } from "@/types/page";
import ComponentGroupRender from "@/ui/Components/ComponentGroupRender";
import IframeRenderer from "@/ui/Components/Renders/IframeRenderer";
import YouTubeEmbedRenderer from "@/ui/Components/Renders/YouTubeEmbedRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import ErrorFallback from "@/ui/Shared/ErrorFallback";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import HeaderRenderer from "@/ui/Components/Renders/HeaderRenderer";
import PostListRenderer from "@/ui/Components/Renders/PostListRenderer";
import SlideshowRenderer from "@/ui/Components/Renders/SlideshowRenderer";
import MapEmbedRenderer from "@/ui/Components/Renders/MapEmbedRenderer";
import ClockRenderer from "@/ui/Components/Renders/ClockRenderer";
import PostDateDisplayRenderer from "@/ui/Components/Renders/PostDateDisplayRenderer";
import PostKeywordDisplayRenderer from "@/ui/Components/Renders/PostKeywordDisplayRenderer";
import RotateRender from "@/ui/Components/RotateRender";
import SearchRenderer from "@/ui/Components/Renders/SearchRenderer";
import EmptySpaceRenderer from "@/ui/Components/Renders/EmptySpaceRenderer";
import MenuRenderer from "@/ui/Components/Renders/MenuRenderer";
import MenuToggleRenderer from "@/ui/Components/Renders/MenuToggleRenderer";
import LinkRender from "@/ui/Components/Renders/LinkRender";
import ShapeBorderEffectRenderer from "@/ui/Components/Renders/ShapeBorderEffectRenderer";
import ShapeHoverEffectRender from "@/ui/Components/Renders/ShapeHoverEffectRender";
import EditorJSRenderer from "@/ui/Components/Renders/EditorJSRenderer";
import AccordionRenderer from "@/ui/Components/Renders/AccordionRenderer";
import TextRotatorRenderer from "@/ui/Components/Renders/TextRotatorRenderer";
import ImageRotatorRenderer from "@/ui/Components/Renders/ImageRotatorRenderer";
import CounterRenderer from "@/ui/Components/Renders/CounterRenderer";
import ContinuousScrollingBannerRenderer from "@/ui/Components/Renders/ContinuousScrollingBannerRenderer";
import TypewriterEffectRender from "@/ui/Components/Renders/TypewriterEffectRender";

const ComponentGroupRenderLazy = dynamic(
  () => import("@/ui/Components/ComponentGroupRender"),
  {
    loading: () => <LoadingFullSize />,
    ssr: false,
  },
);

// Định nghĩa kiểu cho props
type ComponentRendererProps = {
  component: ComponentType;
  isEditMode?: boolean;
  isEditPopup?: boolean;
  containerWidth?: number;
  pageOptions: PageOption[];
  baseCDNUrl?: string;
  isPreview?: boolean;
  isMobile?: boolean;
  isTablet?: boolean;
};

// Component chính
const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  component,
  isEditMode = false,
  isEditPopup = false,
  containerWidth = 0,
  pageOptions,
  baseCDNUrl,
  isPreview = false,
  isMobile = false,
  isTablet = false,
}) => {
  const { data, layout, type, id } = component;

  // Sử dụng useMemo để ghi nhớ renderComponent
  const renderedComponent = useMemo(() => {
    switch (type) {
      case "text":
        return <TextRenderer data={data} />;
      case "button":
        return <ButtonRenderer data={data} />;
      case "shape":
        return <ShapeRenderer data={data} />;
      case "image":
        return <ImageRenderer data={data} baseCDNUrl={baseCDNUrl} />;
      case "video":
        return (
          <VideoRenderer
            data={data}
            baseCDNUrl={baseCDNUrl}
            isEditMode={isEditMode}
          />
        );
      case "audio":
        return (
          <AudioRenderer
            data={data}
            baseCDNUrl={baseCDNUrl}
            isEditMode={isEditMode}
          />
        );
      case "line":
        return <LineRenderer data={data} />;
      case "group":
        const GroupRender = isEditMode
          ? ComponentGroupRenderLazy
          : ComponentGroupRender;
        return (
          <GroupRender
            component={component}
            pageOptions={pageOptions}
            baseCDNUrl={baseCDNUrl}
            isEditMode={isEditMode}
            isPreview={isPreview}
            isMobile={isMobile}
            isTablet={isTablet}
          />
        );
      case "iframe":
        return <IframeRenderer data={data} />;
      case "youtube":
        return <YouTubeEmbedRenderer data={data} />;
      case "header":
        return (
          <HeaderRenderer
            data={data}
            isMobile={isMobile}
            isTablet={isTablet}
            pageOptions={pageOptions}
            isPreview={isPreview}
          />
        );
      case "menuItems":
        return (
          <MenuRenderer
            data={data}
            isMobile={isMobile}
            isTablet={isTablet}
            pageOptions={pageOptions}
            isPreview={isPreview}
          />
        );
      case "menuToggle":
        return <MenuToggleRenderer data={data} />;
      case "slideShow":
        return (
          <SlideshowRenderer
            data={data}
            pageOptions={pageOptions}
            isPreview={isPreview}
            isEditMode={isEditMode}
          />
        );
      case "googleMaps":
        return <MapEmbedRenderer data={data} />;
      case "clock":
        return <ClockRenderer data={data} isEditMode={isEditMode} />;
      case "postList":
        return (
          <PostListRenderer
            data={data}
            pageOptions={pageOptions}
            isPreview={isPreview}
          />
        );
      case "postDate":
        return (
          <PostDateDisplayRenderer data={data} pageOptions={pageOptions} />
        );
      case "postKeywords":
        return (
          <PostKeywordDisplayRenderer data={data} pageOptions={pageOptions} />
        );
      case "emptySpace":
        return <EmptySpaceRenderer data={data} pageOptions={pageOptions} />;
      case "searchBar":
        return (
          <SearchRenderer
            data={data}
            pageOptions={pageOptions}
            isPreview={isPreview}
          />
        );
      case "linkType":
        return (
          <LinkRender
            data={data}
            pageOptions={pageOptions}
            isPreview={isPreview}
          />
        );
      case "shapeBorderEffect":
        return (
          <ShapeBorderEffectRenderer data={data} isEditMode={isEditMode} />
        );
      case "shapeHoverEffect":
        return <ShapeHoverEffectRender data={data} isEditMode={isEditMode} />;
      case "editorJS":
        return <EditorJSRenderer data={data} />;
      case "accordion":
        return <AccordionRenderer data={data} />;
      case "textRotator":
        return <TextRotatorRenderer data={data} isEditMode={isEditMode} />;
      case "imageRotator":
        return (
          <ImageRotatorRenderer
            data={data}
            isEditMode={isEditMode}
            baseCDNUrl={baseCDNUrl}
          />
        );
      case "counterNumber":
        return <CounterRenderer data={data} isEditMode={isEditMode} />;
      case "continuousScrollingBanner":
        return (
          <ContinuousScrollingBannerRenderer
            data={data}
            isEditMode={isEditMode}
          />
        );
      case "typewriterEffect":
        return <TypewriterEffectRender data={data} isEditMode={isEditMode} />;
      default:
        return <div>Thành phần này không được hỗ trợ để hiển thị</div>;
    }
  }, [
    type,
    data,
    baseCDNUrl,
    isEditMode,
    component,
    pageOptions,
    isPreview,
    isMobile,
    isTablet,
  ]);

  // Xác định xem có cho phép overflow hay không
  const allowOverflow = useMemo(
    () => ["header", "group", "searchBar", "menuItems", "accordion"],
    [],
  );
  const { rotation = 0 } = data as EffectType;
  const isAllowOverflow = useMemo(
    () => allowOverflow.includes(type) || rotation > 0,
    [allowOverflow, type, rotation],
  );

  // Move useMemo hooks outside of conditional blocks
  const computedWidth = useMemo(() => {
    return (containerWidth / DEFAULT_COLS) * layout.w * DEFAULT_STEP_SCALE;
  }, [containerWidth, layout.w]);

  const computedHeight = useMemo(() => {
    return DEFAULT_ROWS_HEIGHT * layout.h * DEFAULT_STEP_SCALE;
  }, [layout.h]);

  if (isEditPopup) {
    const width = computedWidth;
    const height = computedHeight;
    return (
      <div
        style={{
          width: `100%`,
          maxWidth: `${computedWidth}px`,
          height: `100%`,
          padding: 8,
        }}
        className="w-full h-full mt-8"
      >
        <AnimatedFlowRender
          data={data}
          pageOptions={pageOptions}
          modeEdit
          id={id}
          isPreview={isPreview}
        >
          <div
            className="w-full h-full"
            style={{
              width: `${width}px`,
              maxWidth: `${width}px`,
              height: `${height}px`,
              padding: 8,
            }}
          >
            <ErrorBoundary errorComponent={ErrorFallback}>
              <RotateRender data={data} type={type}>
                {renderedComponent}
              </RotateRender>
            </ErrorBoundary>
          </div>
        </AnimatedFlowRender>
      </div>
    );
  }

  if (isEditMode) {
    return (
      <ErrorBoundary errorComponent={ErrorFallback}>
        <div
          className={`obs w-full h-full ${
            rotation > 0 ? "" : "overflow-hidden"
          } pointer-events-none select-none`}
        >
          <RotateRender data={data}>{renderedComponent}</RotateRender>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <AnimatedFlowRender
      data={data}
      pageOptions={pageOptions}
      id={id}
      isPreview={isPreview}
    >
      <ErrorBoundary errorComponent={ErrorFallback}>
        <div
          className={`obs w-full h-full ${
            isAllowOverflow ? "" : "overflow-hidden"
          }`}
        >
          <RotateRender data={data}>{renderedComponent}</RotateRender>
        </div>
      </ErrorBoundary>
    </AnimatedFlowRender>
  );
};

// Hàm so sánh tùy chỉnh để React.memo biết khi nào component nên render lại
const areEqual = (
  prevProps: ComponentRendererProps,
  nextProps: ComponentRendererProps,
) => {
  // So sánh từng prop
  return (
    prevProps.component === nextProps.component &&
    prevProps.isEditMode === nextProps.isEditMode &&
    prevProps.isEditPopup === nextProps.isEditPopup &&
    prevProps.containerWidth === nextProps.containerWidth &&
    prevProps.pageOptions === nextProps.pageOptions &&
    prevProps.baseCDNUrl === nextProps.baseCDNUrl &&
    prevProps.isPreview === nextProps.isPreview &&
    prevProps.isMobile === nextProps.isMobile &&
    prevProps.isTablet === nextProps.isTablet
  );
};

// Sử dụng React.memo với hàm so sánh tùy chỉnh
export default React.memo(ComponentRenderer, areEqual);
