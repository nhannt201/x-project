import { create } from "zustand";
import { Project } from "@/types/project";
import {
  ComponentType,
  DataSEO,
  GroupItemData,
  TextType,
} from "@/types/layout";
import { Page } from "@/types/page";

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

export const useSEOStore = create<SEOStoreType>((set) => ({
  dataSEO: defaultDataSEO,
  setDataSEO: (
    projectData: Project,
    currentPage: Page,
    currentComponents: ComponentType[],
  ) => {
    const textComps = currentComponents
      .filter((comp) => comp.type === "text")
      .map((comp) => (comp.data as TextType).content);
    const textCompsInGroups = currentComponents.filter(
      (comp) =>
        comp.type === "group" &&
        (comp.data as GroupItemData).data.filter((d) => d.type === "text"),
    );
    const textInGroups = textCompsInGroups.map((g) => {
      const textFilters = (g.data as GroupItemData).data.filter(
        (d) => d.type === "text",
      );
      return textFilters.map((t) => (t.data as TextType).content).join(" ");
    });
    const content = [...textComps, ...textInGroups].join(" ");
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
