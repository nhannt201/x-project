import { create } from "zustand";
import { Project } from "@/types/project";
import { ComponentType, DataSEO } from "@/types/layout";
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
  const keysToExtract = ["title", "content", "text", "message"];
  let strings: string[] = [];

  if (Array.isArray(data)) {
    data.forEach((item) => {
      strings = strings.concat(extractContent(item));
    });
  } else if (typeof data === "object" && data !== null) {
    const dataObj = data as Record<string, unknown>;
    _forOwn(dataObj, (value, key) => {
      if (keysToExtract.includes(key) && typeof value === "string") {
        strings.push(value);
      } else {
        // Đệ quy nếu value là object hoặc array
        if (typeof value === "object" && value !== null) {
          strings = strings.concat(extractContent(value));
        }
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
