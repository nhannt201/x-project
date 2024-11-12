"use client";
import { Project } from "@/types/project";
import EditorPage from "@/ui/Editor/EditorPage";
import { createProjectValues, ProjectContext } from "@/contexts/ProjectContext";

export default function EditorWrapper({
  projectData,
  dataId,
}: {
  projectData: Project;
  dataId: { projectId: string; pageId: string };
}) {
  const value = createProjectValues(projectData, dataId);
  return (
    <ProjectContext.Provider value={value}>
      <EditorPage />
    </ProjectContext.Provider>
  );
}
