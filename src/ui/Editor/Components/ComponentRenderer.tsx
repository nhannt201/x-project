import React from "react";
import { ComponentType } from "@/types/layout";
import TextRenderer from "./Renders/TextRenderer";
import ButtonRenderer from "./Renders/ButtonRenderer";
import ShapeRenderer from "./Renders/ShapeRenderer";
import ImageRenderer from "./Renders/ImageRenderer";
import LineRenderer from "./Renders/LineRenderer";
import TableRenderer from "./Renders/TableRenderer";
import { DEFAULT_COLS, DEFAULT_ROWS_HEIGHT } from "@/utils/constant";

// Thêm các renderer khác nếu cần

type ComponentRendererProps = {
  component: ComponentType;
  isEditMode?: boolean;
  isEditPopup?: boolean;
  containerWidth?: number;
};

const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  component,
  isEditMode = false,
  isEditPopup = false,
  containerWidth = 0,
}) => {
  const renderComponent = () => {
    switch (component.type) {
      case "text":
        return <TextRenderer component={component} />;
      case "button":
        return <ButtonRenderer component={component} />;
      case "shape":
        return <ShapeRenderer component={component} />;
      case "image":
        return <ImageRenderer component={component} />;
      case "line":
        return <LineRenderer component={component} />;
      case "table":
        return <TableRenderer component={component} />;
      // Thêm các case khác cho các component khác
      default:
        return <div>Cannot render this component</div>;
    }
  };

  const listAllowOverflow = ["button"];
  const canOverflow = listAllowOverflow.includes(component.type);

  if (isEditPopup) {
    const skipList = ["text", "line"];
    if (skipList.includes(component.type)) {
      return (
        <div
          style={{
            width: `auto`,
            height: `auto`,
            padding: 8,
          }}
        >
          {renderComponent()}
        </div>
      );
    } else {
      const width = (containerWidth / DEFAULT_COLS) * component.w * 10;
      const height = DEFAULT_ROWS_HEIGHT * component.h * 10;
      return (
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
      );
    }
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
    <div className={`w-full h-full ${canOverflow ? "" : "overflow-hidden"}`}>
      {renderComponent()}
    </div>
  );
};

export default ComponentRenderer;
