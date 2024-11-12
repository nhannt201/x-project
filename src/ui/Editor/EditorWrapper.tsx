"use client";
import { Project } from "@/types/project";
import { useProjectStore } from "@/stores/useProjectStore";
import { useEffect } from "react";
import EditorPage from "@/ui/Editor/EditorPage";
import { useLayoutStore } from "@/stores/useLayoutStore";

export default function EditorWrapper({
  projectData,
  dataId,
}: {
  projectData: Project;
  dataId: { projectId: string; pageId: string };
}) {
  const setProjectData = useProjectStore((state) => state.setProjectData);
  const initializeComponents = useLayoutStore(
    (state) => state.initializeComponents,
  );

  useEffect(() => {
    setProjectData(projectData, dataId);
  }, [setProjectData, projectData, dataId]);

  useEffect(() => {
    initializeComponents();
  }, [initializeComponents, projectData, dataId]);

  return <EditorPage />;
}
