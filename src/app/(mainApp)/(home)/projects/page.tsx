
import Projects from "@/ui/Home/Projects/Projects";
import { Project } from "@/types/project";
import { Suspense } from "react";
import ProjectsPageSkeleton from "@/ui/Home/Projects/ProjectsPageSkeleton";
import { getProjectsByUser } from "@/app/actions/projectActions";

export const experimental_ppr = true


const fetchProjects = async () => {
    "use server";

    const projects = await getProjectsByUser();
    return projects as Project[]
};

const ProjectPage = async () => {
    const data: Project[] = await fetchProjects();


    return <><Suspense fallback={<ProjectsPageSkeleton />}>
        <Projects data={data} />
    </Suspense ></>
}


export default ProjectPage;
