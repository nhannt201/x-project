import { createContext, useContext } from "react";
import { Project } from "@/types/project";
import { Page, PageOption } from "@/types/page";
import { MyMediaType } from "@/types/media";
import { ReuseComponent } from "@/types/layout";

export type ProjectContextProps = {
  projectData: Project;
  dataId: {
    projectId: string;
    pageId: string;
  };
  defaultPage: Page;
  currentPage: Page;
  pageList: Page[];
  pageOptions: PageOption[] | [];
  currentDomain: DomainPath;
  mediaData: MyMediaType;
  reuseComponents: ReuseComponent[];
  thumbnail: { thumbnailUrl: string; avatarUrl: string };
};

type DomainPath = {
  subdomain: string;
  domain?: string | null;
  fullPath: {
    subdomain: string;
    domain?: string | null;
  };
};

export const ProjectContext = createContext<
  { data: ProjectContextProps | string } | undefined
>(undefined);

export const useProjectContext = (): { data: ProjectContextProps | string } => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProjectContext must be used within a ProjectContext");
  }
  return context;
};
