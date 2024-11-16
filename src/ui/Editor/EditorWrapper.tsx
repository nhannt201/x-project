"use client";
import { Project } from "@/types/project";
import { createProjectValues, ProjectContext } from "@/contexts/ProjectContext";
import { MyMediaType } from "@/types/media";
import dynamic from "next/dynamic";
import React from "react";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";

const EditorPage = dynamic(() => import("@/ui/Editor/EditorPage"), {
  loading: () => <EditorPageSkeleton />,
  ssr: false,
});

export default function EditorWrapper({
  projectData,
  dataId,
  mediaData,
}: {
  projectData: Project;
  dataId: { projectId: string; pageId: string };
  mediaData: MyMediaType;
}) {
  const value = createProjectValues(projectData, dataId, mediaData);
  return (
    <ProjectContext.Provider value={value}>
      <EditorPage />
    </ProjectContext.Provider>
  );
}
