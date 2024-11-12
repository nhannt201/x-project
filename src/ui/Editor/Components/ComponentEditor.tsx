import React, { useCallback } from "react";
import { ComponentData, ComponentType } from "@/types/layout";
import TextEditor from "./Editors/TextEditor";
import ButtonEditor from "./Editors/ButtonEditor";
import ShapeEditor from "./Editors/ShapeEditor";
import ImageEditor from "./Editors/ImageEditor";
import LineEditor from "./Editors/LineEditor";

type ComponentEditorProps = {
  component?: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const ComponentEditor: React.FC<ComponentEditorProps> = ({
  component,
  editComponent,
}) => {
  const updateData = useCallback(
    (newData: Partial<ComponentData>) => {
      if (!component) return; // Kiểm tra component bên trong callback
      editComponent({
        data: {
          ...component.data,
          ...newData,
        },
      });
    },
    [editComponent, component], // Dependencies bao gồm editComponent và component
  );

  if (!component) return <div>Select a component to edit</div>;

  const { data, type } = component;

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
      // Thêm các case khác cho các component khác
      default:
        return <div>No editor available for this component</div>;
    }
  };

  return <div className="flex flex-col h-full w-full">{renderEditor()}</div>;
};

export default ComponentEditor;
