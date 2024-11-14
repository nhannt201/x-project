"use client";
import { Project } from "@/types/project";
import EditorPage from "@/ui/Editor/EditorPage";
import { createProjectValues, ProjectContext } from "@/contexts/ProjectContext";
import { MyMediaType } from "@/types/media";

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
