
import Projects from "@/ui/Home/Projects/Projects";
import { getProjects } from '../../../services/projectService';
import { Project } from "@/types/project";
import { Suspense } from "react";
import ProjectsPageSkeleton from "@/ui/Home/Projects/ProjectsPageSkeleton";



const fetchProjects = async () => {
    "use server";

    const projects = await getProjects({
        populate: 'default_page'
    });
    return projects.data;
};

const ProjectPage = async () => {
    const data: Project[] = await fetchProjects();


    return <Suspense fallback={<ProjectsPageSkeleton />}>
        <Projects data={data} />
    </Suspense >
}


export default ProjectPage;
