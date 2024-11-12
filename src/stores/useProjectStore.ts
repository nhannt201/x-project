import { create } from "zustand";
import { Project } from "@/types/project";
import { Page, PageOption } from "@/types/page";
import { convertPageOptions } from "@/utils/projectUltils";

type ProjectStoreType = {
  projectData: Project | null;
  dataId: DataId | null;
  defaultPage: Page | null;
  currentPage: Page | null;
  pageList: Page[] | null;
  pageOptions: PageOption[] | [];
  currentDomain: DomainPath | null;
  setProjectData: (user: Project, data: DataId) => void;
};

type DomainPath = {
  subdomain: string;
  domain?: string | null;
  fullPath: {
    subdomain: string;
    domain?: string | null;
  };
};

type DataId = {
  projectId: string;
  pageId: string;
};

export const useProjectStore = create<ProjectStoreType>((set) => ({
  projectData: null,
  dataId: null,
  defaultPage: null,
  currentPage: null,
  currentDomain: null,
  pageList: null,
  pageOptions: [],
  setProjectData: (projectData: Project, data: DataId) => {
    set({ projectData });
    set({ pageList: projectData.page_layouts });

    const { domain, subdomain, default_page, page_layouts } = projectData;

    set({ dataId: data });
    set({ defaultPage: default_page });
    set({
      currentPage:
        page_layouts.find((p) => p.documentId === data?.pageId) || default_page,
    });

    set({
      currentDomain: {
        subdomain,
        domain,
        fullPath: {
          subdomain: `https://${subdomain}.uyu.vn`,
          domain: domain ? `https://${domain}` : null,
        },
      },
    });

    set({ pageOptions: convertPageOptions(page_layouts) });

    const currentPage = useProjectStore.getState().currentPage;
    if (!currentPage) return;
  },
}));
