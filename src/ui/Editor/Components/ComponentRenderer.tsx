import React from "react";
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
import ComponentGroupRender from "@/ui/Editor/Components/ComponentGroupRender";
import IframeRenderer from "@/ui/Editor/Components/Renders/IframeRenderer";
import YouTubeEmbedRenderer from "@/ui/Editor/Components/Renders/YouTubeEmbedRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import ErrorFallback from "@/ui/Shared/ErrorFallback";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import HeaderRenderer from "@/ui/Editor/Components/Renders/HeaderRenderer";
import PostListRenderer from "@/ui/Editor/Components/Renders/PostListRenderer";
import SlideshowRenderer from "@/ui/Editor/Components/Renders/SlideshowRenderer";
import MapEmbedRenderer from "@/ui/Editor/Components/Renders/MapEmbedRenderer";
import ClockRenderer from "@/ui/Editor/Components/Renders/ClockRenderer";
import PostDateDisplayRenderer from "@/ui/Editor/Components/Renders/PostDateDisplayRenderer";
import PostKeywordDisplayRenderer from "@/ui/Editor/Components/Renders/PostKeywordDisplayRenderer";
import RotateRender from "@/ui/Editor/Components/RotateRender";
import SearchRenderer from "@/ui/Editor/Components/Renders/SearchRenderer";
import EmptySpaceRenderer from "@/ui/Editor/Components/Renders/EmptySpaceRenderer";

const ComponentGroupRenderLazy = dynamic(
  () => import("@/ui/Editor/Components/ComponentGroupRender"),
  {
    loading: () => <LoadingFullSize />,
    ssr: false,
  },
);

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
  const renderComponent = () => {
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

      default:
        return <div>Thành phần này không được hỗ trợ để hiển thị</div>;
    }
  };

  const allowOverflow = ["header", "group", "searchBar"];
  const { rotation = 0 } = data as EffectType;
  const isAllowOverflow = allowOverflow.includes(type) || rotation > 0;

  if (isEditPopup) {
    const width =
      (containerWidth / DEFAULT_COLS) * layout.w * DEFAULT_STEP_SCALE;
    const height = DEFAULT_ROWS_HEIGHT * layout.h * DEFAULT_STEP_SCALE;
    return (
      <div
        style={{
          width: `${width}px`,
          maxWidth: `${width}px`,
          height: `${height}px`,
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
                {renderComponent()}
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
          className={`w-full h-full ${rotation > 0 ? "" : "overflow-hidden"} pointer-events-none select-none`}
        >
          <RotateRender data={data}>{renderComponent()}</RotateRender>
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
          className={`w-full h-full ${isAllowOverflow ? "" : "overflow-hidden"}`}
        >
          <RotateRender data={data}>{renderComponent()}</RotateRender>
        </div>
      </ErrorBoundary>
    </AnimatedFlowRender>
  );
};

export default ComponentRenderer;
