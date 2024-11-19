import React from "react";
import { ComponentType } from "@/types/layout";
import TextRenderer from "./Renders/TextRenderer";
import ButtonRenderer from "./Renders/ButtonRenderer";
import ShapeRenderer from "./Renders/ShapeRenderer";
import ImageRenderer from "./Renders/ImageRenderer";
import VideoRenderer from "./Renders/VideoRenderer";
import LineRenderer from "./Renders/LineRenderer";
import AudioRenderer from "./Renders/AudioRenderer";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";
import AnimatedFlowRender from "./AnimatedFlowRender";
import { PageOption } from "@/types/page";
import ComponentGroupRender from "@/ui/Editor/Components/ComponentGroupRender";
import IframeRenderer from "@/ui/Editor/Components/Renders/IframeRenderer";
import YouTubeEmbedRenderer from "@/ui/Editor/Components/Renders/YouTubeEmbedRenderer";

type ComponentRendererProps = {
  component: ComponentType;
  isEditMode?: boolean;
  isEditPopup?: boolean;
  containerWidth?: number;
  pageOptions: PageOption[];
  baseCDNUrl?: string;
};

const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  component,
  isEditMode = false,
  isEditPopup = false,
  containerWidth = 0,
  pageOptions,
  baseCDNUrl,
}) => {
  const { data, layout, type } = component;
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
      case "group": //Component dac biet.
        return (
          <ComponentGroupRender
            component={component}
            pageOptions={pageOptions}
            baseCDNUrl={baseCDNUrl}
          />
        );
      case "iframe":
        return <IframeRenderer data={data} />;
      case "youtube":
        return <YouTubeEmbedRenderer data={data} />;
      default:
        return <div>Cannot render this component</div>;
    }
  };

  if (isEditPopup) {
    const width = (containerWidth / DEFAULT_COLS) * layout.w * 10;
    const height = DEFAULT_ROWS_HEIGHT * layout.h * 10;
    return (
      <AnimatedFlowRender data={data} pageOptions={pageOptions} modeEdit>
        <div
          style={{
            width: `${width}px`,
            maxWidth: `${width}px`,
            height: `${height}px`,
            padding: 8,
          }}
        >
          {renderComponent()}
        </div>
      </AnimatedFlowRender>
    );
  }

  if (isEditMode) {
    return (
      <div
        className={`w-full h-full overflow-hidden pointer-events-none select-none`}
      >
        {renderComponent()}
      </div>
    );
  }
  return (
    <AnimatedFlowRender data={data} pageOptions={pageOptions}>
      <div className={`w-full h-full overflow-hidden`}>{renderComponent()}</div>
    </AnimatedFlowRender>
  );
};

export default ComponentRenderer;
