import { createContext, useContext } from "react";
import { Project } from "@/types/project";
import { Page, PageOption } from "@/types/page";
import { convertPageOptions } from "@/utils/projectUltils";
import { MyMediaType } from "@/types/media";
import { ReuseComponent } from "@/types/layout";

type ProjectContextProps = {
  projectData: Project;
  dataId: DataId;
  defaultPage: Page;
  currentPage: Page;
  pageList: Page[];
  pageOptions: PageOption[] | [];
  currentDomain: DomainPath;
  mediaData: MyMediaType;
  reuseComponents: ReuseComponent[];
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

export const createProjectValues = (
  projectData: Project,
  dataId: DataId,
  mediaData: MyMediaType,
  reuseComponents: ReuseComponent[],
) => {
  const {
    domain,
    subdomain,
    default_page: defaultPage,
    page_layouts: pageList,
  } = projectData;
  const currentPage =
    pageList.find((p) => p.documentId === dataId.pageId) || defaultPage;
  const currentDomain = {
    subdomain,
    domain,
    fullPath: {
      subdomain: `https://${subdomain}.uyu.vn`,
      domain: domain ? `https://${domain}` : null,
    },
  };
  const pageOptions = convertPageOptions(pageList);
  return {
    projectData,
    dataId,
    defaultPage,
    currentPage,
    currentDomain,
    pageOptions,
    pageList,
    mediaData,
    reuseComponents,
  };
};

export const ProjectContext = createContext<ProjectContextProps | undefined>(
  undefined,
);

export const useProjectContext = (): ProjectContextProps => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProjectContext must be used within a ProjectContext");
  }
  return context;
};
