import React, { useMemo } from "react";
import GridLayout from "react-grid-layout";
import { ComponentOption, ComponentType, GroupItemData } from "@/types/layout";
import {
  DEFAULT_COLS,
  DEFAULT_LG_WIDTH,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_SM_WIDTH,
  DEFAULT_STEP_SCALE,
  DEFAULT_XS_WIDTH,
} from "@/utils/constant";
import { PageOption } from "@/types/page";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";
import { useActiveViewStore } from "@/stores/useActiveViewStore";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";

const ComponentRendererLazy = dynamic(
  () => import("@/ui/Editor/Components/ComponentRenderer"),
  {
    loading: () => <LoadingFullSize />,
    ssr: false,
  },
);

const GridLayoutLazy = dynamic(() => import("react-grid-layout"), {
  loading: () => <LoadingFullSize />,
  ssr: false,
});

// Định nghĩa kiểu cho props
type GroupRenderProps = {
  component: ComponentType;
  pageOptions: PageOption[];
  baseCDNUrl?: string;
  isEditMode?: boolean;
  componentOptions?: ComponentOption[];
  isPreview?: boolean;
};

// Component chính
const ComponentGroupRender: React.FC<GroupRenderProps> = ({
  pageOptions,
  component,
  baseCDNUrl,
  isEditMode = false,
  isPreview = false,
}) => {
  const { data } = component;
  const { data: currentLayout, layout: fixedLayout } = data as GroupItemData;
  const { x: parentX, y: parentY } = fixedLayout;

  // Sử dụng useMemo để ghi nhớ layout
  const layout = useMemo(
    () =>
      currentLayout.map((comp) => ({
        i: comp.layout.i,
        x: comp.layout.x - parentX,
        y: comp.layout.y - parentY,
        w: Math.round(comp.layout.w * DEFAULT_STEP_SCALE),
        h: Math.round(comp.layout.h * DEFAULT_STEP_SCALE),
      })),
    [currentLayout, parentX, parentY],
  );

  // Chỉ lấy state activeView cần thiết để giảm số lần render lại
  const activeView = useActiveViewStore((state) => state.activeView);

  // Sử dụng useMemo để ghi nhớ width dựa trên activeView
  const layoutWidthComputed = useMemo(() => {
    switch (activeView) {
      case "desktop":
        return DEFAULT_LG_WIDTH;
      case "tablet":
        return DEFAULT_SM_WIDTH;
      default:
        return DEFAULT_XS_WIDTH;
    }
  }, [activeView]);

  const Render = isEditMode ? ComponentRendererLazy : ComponentRenderer;
  const Layout = isEditMode ? GridLayoutLazy : GridLayout;

  return (
    <Layout
      className="layout"
      layout={layout}
      cols={DEFAULT_COLS}
      rowHeight={DEFAULT_ROWS_HEIGHT}
      width={layoutWidthComputed}
      isResizable={false}
      isDraggable={false}
      compactType={null}
      margin={[0, 0]}
      containerPadding={[0, 0]}
      allowOverlap={true}
      autoSize={false}
      useCSSTransforms={true}
    >
      {currentLayout.map((comp) => (
        <div key={comp.id}>
          <Render
            component={comp}
            pageOptions={pageOptions}
            baseCDNUrl={baseCDNUrl}
            isEditMode={isEditMode}
            isPreview={isPreview}
          />
        </div>
      ))}
    </Layout>
  );
};

// Hàm so sánh tùy chỉnh để React.memo biết khi nào component nên render lại
const areEqual = (prevProps: GroupRenderProps, nextProps: GroupRenderProps) => {
  // So sánh các props không phải 'component'
  if (
    prevProps.pageOptions !== nextProps.pageOptions ||
    prevProps.baseCDNUrl !== nextProps.baseCDNUrl ||
    prevProps.isEditMode !== nextProps.isEditMode ||
    prevProps.isPreview !== nextProps.isPreview
  ) {
    return false;
  }

  // So sánh 'component.data' bằng cách so sánh các tham chiếu
  if (prevProps.component.data !== nextProps.component.data) {
    return false;
  }

  // Nếu không có sự thay đổi, trả về true để ngăn không cho render lại
  return true;
};

// Sử dụng React.memo với hàm so sánh tùy chỉnh
export default React.memo(ComponentGroupRender, areEqual);
