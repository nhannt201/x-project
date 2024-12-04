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

function extractContent(data: any): string[] {
  let strings: string[] = [];

  if (typeof data === "string") {
  } else if (Array.isArray(data)) {
    data.forEach((item) => {
      strings = strings.concat(extractContent(item));
    });
  } else if (typeof data === "object" && data !== null) {
    if ("title" in data && typeof data["title"] === "string") {
      strings.push(data["title"]);
    }
    if ("content" in data && typeof data["content"] === "string") {
      strings.push(data["content"]);
    }
    if ("text" in data && typeof data["text"] === "string") {
      strings.push(data["text"]);
    }
    if ("message" in data && typeof data["message"] === "string") {
      strings.push(data["message"]);
    }

    _forOwn(data, (value) => {
      if (
        value !== data["title"] &&
        value !== data["content"] &&
        value !== data["text"] &&
        value !== data["message"]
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
    // const textComps = currentComponents
    //   .filter((comp) => comp.type === "text")
    //   .map((comp) => (comp.data as TextType).content);
    // const textCompsInGroups = currentComponents.filter(
    //   (comp) =>
    //     comp.type === "group" &&
    //     (comp.data as GroupItemData).data.filter((d) => d.type === "text"),
    // );
    // const textInGroups = textCompsInGroups.map((g) => {
    //   const textFilters = (g.data as GroupItemData).data.filter(
    //     (d) => d.type === "text",
    //   );
    //   return textFilters.map((t) => (t.data as TextType).content).join(" ");
    // });
    // const content = [...textComps, ...textInGroups].join(" ");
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
