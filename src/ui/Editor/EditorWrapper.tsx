"use client";
import { ProjectContext } from "@/contexts/ProjectContext";
import React from "react";
import MemoryOverlay from "@/ui/Shared/MemoryOverlay";
import EditorHookWrapper from "@/ui/Editor/EditorHookWrapper";
import EditorPage from "@/ui/Editor/EditorPage";

export default function EditorWrapper({ value }: { value: string }) {
  return (
    <ProjectContext.Provider value={{ data: value }}>
      <EditorHookWrapper>
        <MemoryOverlay>
          <EditorPage />
        </MemoryOverlay>
      </EditorHookWrapper>
    </ProjectContext.Provider>
  );
}
