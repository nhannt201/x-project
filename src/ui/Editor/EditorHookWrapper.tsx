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
import {
  convertPageOptions,
  convertProjectSettings,
} from "@/utils/projectUltils";
import useProjectSettingsStore from "@/stores/useProjectSettingsStore";
import { useStorageStore } from "@/stores/useStorageStore";
import { useStateActionsStore } from "@/stores/useStateActionsStore";
import { getPageListByProjectId } from "@/actions/pageActions";
import { Page } from "@/types/page";

export default function EditorHookWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { publicKey } = useUserContext();

  const { data } = useProjectContext();

  const { currentPage, projectData, mediaData, pageList, thumbnail, dataId } =
    useMemo(() => {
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

  const setPageList = usePageStore((state) => state.setPageList);
  useEffect(() => {
    setPageList(pageList);
  }, [pageList]);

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
    setPagePublished: setPagePublishedStore,
    setWebPublished: setWebPublishedStore,
    setPageListOptions: setPageListOptionsStore,
  } = usePageStore(
    useShallow((state) => ({
      setPagePublished: state.setPagePublished,
      setWebPublished: state.setWebPublished,
      setPageListOptions: state.setPageListOptions,
    })),
  );

  useEffect(() => {
    setPagePublishedStore(Boolean(currentPage?.is_published));
  }, [currentPage?.is_published]);

  useEffect(() => {
    setWebPublishedStore(Boolean(projectData?.is_published));
  }, [projectData?.is_published]);

  const setProjectMedia = useStorageStore((state) => state.setProjectMedia);
  useEffect(() => {
    setProjectMedia(mediaData);
  }, [mediaData]);

  const defaultPage = {
    name: projectData.default_page?.config.title ?? "",
    value: projectData.default_page?.documentId ?? "",
  };

  const initialize = useProjectSettingsStore((state) => state.initialize);

  useEffect(() => {
    initialize({
      ...convertProjectSettings(projectData),
      defaultPage,
    });
    setPageListOptionsStore(convertPageOptions(pageList));
  }, [projectData]);

  const setPageThumbnailUrl = usePageStore(
    (state) => state.setPageThumbnailUrl,
  );
  useEffect(() => {
    setPageThumbnailUrl({
      thumbnailUrl: thumbnail.thumbnailUrl,
      avatarUrl: thumbnail.avatarUrl,
    });
  }, [thumbnail]);

  const isRenewPageListAPI = useStateActionsStore(
    (state) => state.isRenewPageListAPI,
  );
  const setRenewPageList = useStateActionsStore(
    (state) => state.setRenewPageListAPI,
  );
  useEffect(() => {
    if (isRenewPageListAPI) {
      const fetchData = async () => {
        const response = await getPageListByProjectId(dataId.projectId);

        const pages = JSON.parse(
          decryptHook(response, "pageList_action"),
        ) as Page[];

        setRenewPageList(false);
        setPageList(pages);
        setPageListOptionsStore(convertPageOptions(pages));
      };

      // Gọi hàm async
      fetchData();
    }
  }, [isRenewPageListAPI]);

  return children;
}
