import React, { useMemo } from "react";
import GridLayout from "react-grid-layout";
import { ComponentOption, ComponentType, GroupItemData } from "@/types/layout";
import {
  DEFAULT_COLS,
  DEFAULT_ROWS_HEIGHT,
  DEFAULT_STEP_SCALE,
} from "@/utils/constant";
import { PageOption } from "@/types/page";
import ComponentRenderer from "@/ui/Components/ComponentRenderer";
import dynamic from "next/dynamic";
import LoadingFullSize from "@/ui/Shared/LoadingFullSize";
import { useGroupItemStore } from "@/stores/useGroupItemStore";

const ComponentRendererLazy = dynamic(
  () => import("@/ui/Components/ComponentRenderer"),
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
  isMobile: boolean;
  isTablet: boolean;
};

// Component chính
const ComponentGroupRender: React.FC<GroupRenderProps> = ({
  pageOptions,
  component,
  baseCDNUrl,
  isEditMode = false,
  isPreview = false,
  isMobile = false,
  isTablet = false,
}) => {
  const layoutWidth = useGroupItemStore((state) => state.layoutWidth);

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

  const Render = isEditMode ? ComponentRendererLazy : ComponentRenderer;
  const Layout = isEditMode ? GridLayoutLazy : GridLayout;

  const GroupLayout = (
    <Layout
      className="layout"
      layout={layout}
      cols={DEFAULT_COLS}
      rowHeight={DEFAULT_ROWS_HEIGHT}
      width={layoutWidth}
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
            isMobile={isMobile}
            isTablet={isTablet}
          />
        </div>
      ))}
    </Layout>
  );

  return component.sectionId ? (
    <div key={component.id} id={`${component.sectionId}`}>
      {GroupLayout}
    </div>
  ) : (
    GroupLayout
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
