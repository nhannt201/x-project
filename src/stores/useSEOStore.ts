import { create } from "zustand";
import { Project } from "@/types/project";
import {
  ComponentData,
  ComponentType,
  DataSEO,
  GroupItemData,
} from "@/types/layout";
import { Page } from "@/types/page";
import _forOwn from "lodash/forOwn";

type SEOStoreType = {
  dataSEO: DataSEO;
  setDataSEO: (
    projectData: Project,
    currentPage: Page,
    currentComponents: ComponentType[],
  ) => void;
};

const defaultDataSEO = {
  siteName: "",
  title: "",
  path: "",
  description: "",
  keywords: "",
  content: "",
  hasThumbnail: false,
  hasFavicon: false,
  domain: "",
  isIndexable: true,
};

function extractContent(data: unknown): string[] {
  let strings: string[] = [];

  if (typeof data === "string") {
    strings.push(data);
  } else if (Array.isArray(data)) {
    data.forEach((item) => {
      strings = strings.concat(extractContent(item));
    });
  } else if (typeof data === "object" && data !== null) {
    const dataObj = data as Record<string, unknown>;

    if ("title" in dataObj && typeof dataObj["title"] === "string") {
      strings.push(dataObj["title"]);
    }
    if ("content" in dataObj && typeof dataObj["content"] === "string") {
      strings.push(dataObj["content"]);
    }
    if ("text" in dataObj && typeof dataObj["text"] === "string") {
      strings.push(dataObj["text"]);
    }
    if ("message" in dataObj && typeof dataObj["message"] === "string") {
      strings.push(dataObj["message"]);
    }

    _forOwn(dataObj, (value) => {
      if (
        value !== dataObj["title"] &&
        value !== dataObj["content"] &&
        value !== dataObj["text"] &&
        value !== dataObj["message"]
      ) {
        strings = strings.concat(extractContent(value));
      }
    });
  }

  return strings;
}

export const useSEOStore = create<SEOStoreType>((set) => ({
  dataSEO: defaultDataSEO,
  setDataSEO: (
    projectData: Project,
    currentPage: Page,
    currentComponents: ComponentType[],
  ) => {
    const extractedStrings = extractContent(currentComponents);
    const content = extractedStrings.join(" ");
    const dataSEO = {
      siteName: projectData.name,
      title: currentPage.config.title,
      path: currentPage.config.path,
      description: currentPage.config.description ?? "",
      keywords: currentPage.config.keywords,
      content,
      hasThumbnail: Boolean(currentPage.thumbnail || currentPage.avatar),
      hasFavicon: projectData.favicon !== null,
      domain: projectData.domain,
      isIndexable: projectData.config.is_show_search_engine,
    };

    set({ dataSEO });
  },
}));
