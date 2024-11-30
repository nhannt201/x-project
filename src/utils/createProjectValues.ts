import { Project } from "@/types/project";
import { MyMediaType } from "@/types/media";
import { ReuseComponent } from "@/types/layout";
import { convertPageOptions } from "@/utils/projectUltils";

export const createProjectValues = (
  projectData: Project,
  dataId: {
    projectId: string;
    pageId: string;
  },
  mediaData: MyMediaType,
  reuseComponents: ReuseComponent[],
  thumbnail: { thumbnailUrl: string; avatarUrl: string },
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
    thumbnail,
  };
};
