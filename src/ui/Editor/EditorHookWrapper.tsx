"use client";

import React, { useEffect, useMemo } from "react";
import { useUserContext } from "@/contexts/UserContext";
import {
  ProjectContextProps,
  useProjectContext,
} from "@/contexts/ProjectContext";
import { decryptHook } from "@/utils/clientEncryption";
import useComponentsStore from "@/stores/useComponentsStore";
import { usePageStore } from "@/stores/usePageStore";
import { useShallow } from "zustand/react/shallow";

export default function EditorHookWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { publicKey } = useUserContext();

  const { data } = useProjectContext();

  const { currentPage, projectData } = useMemo(() => {
    return JSON.parse(
      decryptHook(data as string, publicKey),
    ) as ProjectContextProps;
  }, [data, publicKey]);

  const initializeComponents = useComponentsStore(
    (state) => state.initializeComponents,
  );

  useEffect(() => {
    initializeComponents(currentPage.data || {});
  }, [currentPage.documentId, currentPage.data]);

  const setPageConfig = usePageStore((state) => state.setPageConfig);

  useEffect(() => {
    setPageConfig(currentPage.config);
  }, [currentPage.config]);

  const isEdited = usePageStore((state) => state.edited);

  useEffect(() => {
    if (!isEdited) return;

    function beforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }

    window.addEventListener("beforeunload", beforeUnload);

    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [isEdited]);

  const {
    setIsSaveDraft: setSaveDraftStore,
    setPagePublished: setPagePublishedStore,
    setWebPublished: setWebPublishedStore,
  } = usePageStore(
    useShallow((state) => ({
      setIsSaveDraft: state.setIsSaveDraft,
      setPagePublished: state.setPagePublished,
      setWebPublished: state.setWebPublished,
    })),
  );

  useEffect(() => {
    setPagePublishedStore(Boolean(currentPage?.is_published));
  }, [currentPage?.is_published]);

  useEffect(() => {
    setSaveDraftStore(Boolean(currentPage?.is_draft));
  }, [currentPage?.is_draft]);

  useEffect(() => {
    setWebPublishedStore(Boolean(projectData?.is_published));
  }, [projectData?.is_published]);

  return children;
}
