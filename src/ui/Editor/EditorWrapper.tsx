"use client";
import { ProjectContext } from "@/contexts/ProjectContext";
import dynamic from "next/dynamic";
import React from "react";
import EditorPageSkeleton from "@/ui/Editor/EditorPageSkeleton";
import MemoryOverlay from "@/ui/Shared/MemoryOverlay";
import EditorHookWrapper from "@/ui/Editor/EditorHookWrapper";

const EditorPage = dynamic(() => import("@/ui/Editor/EditorPage"), {
  loading: () => <EditorPageSkeleton />,
  ssr: true,
});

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
