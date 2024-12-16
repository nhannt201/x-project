import React from "react";
import { ComponentData, ComponentType } from "@/types/layout";
import TextEditor from "./Editors/TextEditor";
import ButtonEditor from "./Editors/ButtonEditor";
import ShapeEditor from "./Editors/ShapeEditor";
import ImageEditor from "./Editors/ImageEditor";
import LineEditor from "./Editors/LineEditor";
import VideoEditor from "./Editors/VideoEditor";
import AudioEditor from "./Editors/AudioEditor";
import IframeEditor from "@/ui/Components/Editors/IframeEditor";
import YouTubeEmbedEditor from "@/ui/Components/Editors/YouTubeEmbedEditor";
import HeaderEditor from "@/ui/Components/Editors/HeaderEditor";
import { PageOption } from "@/types/page";
import PostListEditor from "@/ui/Components/Editors/PostListEditor";
import ErrorFallback from "@/ui/Shared/ErrorFallback";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import SlideshowEditor from "@/ui/Components/Editors/SlideshowEditor";
import MapEmbedEditor from "@/ui/Components/Editors/MapEmbedEditor";
import ClockEditor from "@/ui/Components/Editors/ClockEditor";
import PostDateDisplayEditor from "@/ui/Components/Editors/PostDateDisplayEditor";
import PostKeywordDisplayEditor from "@/ui/Components/Editors/PostKeywordDisplayEditor";
import SearchEditor from "@/ui/Components/Editors/SearchEditor";
import EmptySpaceEditor from "@/ui/Components/Editors/EmptySpaceEditor";
import MenuEditor from "@/ui/Components/Editors/MenuEditor";
import MenuToggleEditor from "@/ui/Components/Editors/MenuToggleEditor";
import LinkEditor from "@/ui/Components/Editors/LinkEditor";
import ShapeBorderEffectEditor from "@/ui/Components/Editors/ShapeBorderEffectEditor";
import ShapeHoverEffectEditor from "@/ui/Components/Editors/ShapeHoverEffectEditor";
import AccordionEditor from "@/ui/Components/Editors/AccordionEditor";
import dynamic from "next/dynamic";
import TextRotatorEditor from "@/ui/Components/Editors/TextRotatorEditor";
import ImageRotatorEditor from "@/ui/Components/Editors/ImageRotatorEditor";
import CounterEditor from "@/ui/Components/Editors/CounterEditor";
import ContinuousScrollingBannerEditor from "@/ui/Components/Editors/ContinuousScrollingBannerEditor";
import TypewriterEffectEditor from "@/ui/Components/Editors/TypewriterEffectEditor";

// Sử dụng dynamic import với ssr: false cho EditorJSEditor
const EditorJSEditor = dynamic(
  () => import("@/ui/Components/Editors/EditorJSEditor"),
  { ssr: false, loading: () => <p>Đang tải trình soạn văn bản...</p> },
);

type ComponentEditorProps = {
  component?: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
  pageOptions?: PageOption[];
};

const ComponentEditor: React.FC<ComponentEditorProps> = ({
  component,
  editComponent,
  pageOptions = [],
}) => {
  if (!component) return <div>Select a component to edit</div>;

  const { data, type } = component;
  const updateData = (newData: Partial<ComponentData>) => {
    editComponent({
      data: {
        ...data,
        ...newData,
      } as unknown as ComponentData,
    });
  };

  const renderEditor = () => {
    switch (type) {
      case "text":
        return <TextEditor data={data} updateData={updateData} />;
      case "button":
        return <ButtonEditor data={data} updateData={updateData} />;
      case "shape":
        return <ShapeEditor data={data} updateData={updateData} />;
      case "image":
        return <ImageEditor data={data} updateData={updateData} />;
      case "line":
        return <LineEditor data={data} updateData={updateData} />;
      case "video":
        return <VideoEditor data={data} updateData={updateData} />;
      case "audio":
        return <AudioEditor data={data} updateData={updateData} />;
      case "iframe":
        return <IframeEditor data={data} updateData={updateData} />;
      case "youtube":
        return <YouTubeEmbedEditor data={data} updateData={updateData} />;
      case "header":
        return (
          <HeaderEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "menuItems":
        return (
          <MenuEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "menuToggle":
        return <MenuToggleEditor data={data} updateData={updateData} />;
      case "slideShow":
        return (
          <SlideshowEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "googleMaps":
        return <MapEmbedEditor data={data} updateData={updateData} />;
      case "clock":
        return <ClockEditor data={data} updateData={updateData} />;
      case "postList":
        return (
          <PostListEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "postDate":
        return (
          <PostDateDisplayEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "postKeywords":
        return (
          <PostKeywordDisplayEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "searchBar":
        return <SearchEditor data={data} updateData={updateData} />;
      case "emptySpace":
        return <EmptySpaceEditor data={data} updateData={updateData} />;
      case "linkType":
        return (
          <LinkEditor
            data={data}
            updateData={updateData}
            pageOptions={pageOptions}
          />
        );
      case "shapeBorderEffect":
        return <ShapeBorderEffectEditor data={data} updateData={updateData} />;
      case "shapeHoverEffect":
        return <ShapeHoverEffectEditor data={data} updateData={updateData} />;
      case "editorJS":
        return <EditorJSEditor data={data} updateData={updateData} />;
      case "accordion":
        return <AccordionEditor data={data} updateData={updateData} />;
      case "textRotator":
        return <TextRotatorEditor data={data} updateData={updateData} />;
      case "imageRotator":
        return <ImageRotatorEditor data={data} updateData={updateData} />;
      case "counterNumber":
        return <CounterEditor data={data} updateData={updateData} />;
      case "continuousScrollingBanner":
        return (
          <ContinuousScrollingBannerEditor
            data={data}
            updateData={updateData}
          />
        );
      case "typewriterEffect":
        return <TypewriterEffectEditor data={data} updateData={updateData} />;
      default:
        return <div>Bạn không thể chỉnh sửa thành phần này!</div>;
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <ErrorBoundary errorComponent={ErrorFallback}>
        {renderEditor()}
      </ErrorBoundary>
    </div>
  );
};

export default ComponentEditor;
