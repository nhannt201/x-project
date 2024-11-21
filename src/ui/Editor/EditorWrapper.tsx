"use client";
import { Project } from "@/types/project";
import { createProjectValues, ProjectContext } from "@/contexts/ProjectContext";
import { MyMediaType } from "@/types/media";
import dynamic from "next/dynamic";
import React from "react";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";
import { ReuseComponent } from "@/types/layout";

const EditorPage = dynamic(() => import("@/ui/Editor/EditorPage"), {
  loading: () => <EditorPageSkeleton />,
  ssr: true,
});

export default function EditorWrapper({
  projectData,
  dataId,
  mediaData,
  reuseComponents,
}: {
  projectData: Project;
  dataId: { projectId: string; pageId: string };
  mediaData: MyMediaType;
  reuseComponents: ReuseComponent[];
}) {
  const value = createProjectValues(
    projectData,
    dataId,
    mediaData,
    reuseComponents,
  );
  return (
    <ProjectContext.Provider value={value}>
      <EditorPage />
    </ProjectContext.Provider>
  );
}
