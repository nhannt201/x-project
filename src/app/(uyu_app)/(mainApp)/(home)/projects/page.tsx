import Projects from "@/ui/Home/Projects/Projects";
import { ListProject } from "@/types/project";
import { Suspense } from "react";
import ProjectsPageSkeleton from "@/ui/Home/Projects/ProjectsPageSkeleton";
import { getProjectsByUser } from "@/app/actions/projectActions";

export const experimental_ppr = true;

const fetchProjects = async () => {
  "use server";

  const projects = await getProjectsByUser();

  return projects?.map((project) => {
    const coverThumbnail = project.cover
      ? project.cover.formats.large.hash + project.cover.formats.large.ext
      : "";
    return {
      documentId: project.documentId,
      domain: project.domain,
      name: project.name,
      createdAt: project.createdAt,
      publishedAt: project.publishedAt,
      subdomain: project.subdomain,
      updatedAt: project.updatedAt,
      default_page: {
        documentId: project.default_page.documentId,
      },
      cover: project.cover
        ? `${process.env.UYU_URL}/api/images/${coverThumbnail}`
        : "",
    };
  }) as ListProject[];
};

const ProjectPage = async () => {
  const data = await fetchProjects();
  return (
    <>
      <Suspense fallback={<ProjectsPageSkeleton />}>
        <Projects data={data} />
      </Suspense>
    </>
  );
};

export default ProjectPage;
