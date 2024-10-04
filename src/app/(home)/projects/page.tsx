
import Projects from "@/ui/Home/Projects/Projects";
import { getProjects } from '../../../services/projectService';
import { Project } from "@/types/project";



const fetchProjects = async () => {
    "use server";

    const projects = await getProjects({
        populate: 'default_page'
    });
    return projects.data;
};

const ProjectPage = async () => {
    const data: Project[] = await fetchProjects();


    return <Projects data={data} />
}


export default ProjectPage;
