

import { getProject } from '@/services/projectService';
import { Page } from '@/types/page';
import EditorPage from '@/ui/Editor/EditorPage';
import { notFound } from 'next/navigation';

async function Editor({ params }: { params: { pageId: string, projectId: string } }) {

    const { pageId, projectId } = await params;
    const project = await getProject(projectId, { populate: ['page_layouts', 'default_page'] })

    const { page_layouts } = project.data
    const listPageIds = page_layouts.map((p: Page) => p.documentId)
    if (!listPageIds.includes(pageId)) {
        notFound()
    }

    return <EditorPage projectData={project.data} />

};

export default Editor;
