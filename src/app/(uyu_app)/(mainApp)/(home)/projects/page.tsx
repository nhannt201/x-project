import Projects from "@/ui/Home/Projects/Projects";
import { Suspense } from "react";
import ProjectsPageSkeleton from "@/ui/Home/Projects/ProjectsPageSkeleton";
import { getProjectsByUser } from "@/app/actions/projectActions";

export const experimental_ppr = true;

const fetchProjects = async () => {
  "use server";

  return getProjectsByUser();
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
