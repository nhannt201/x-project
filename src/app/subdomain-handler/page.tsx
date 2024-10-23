// src/app/subdomain-handler/page.tsx
// 'use server'
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getProjects } from '@/services/projectService';

import _head from 'lodash/head'
import _trimStart from 'lodash/trimStart'
import _isEmpty from 'lodash/isEmpty'

import LayoutPreview from '../../ui/Editor/Layout/LayoutPreview'
import { Project } from "@/types/project";


interface SubdomainHandlerProps {
    searchParams: { path?: string };
}

export const metadata: Metadata = {
};


const fetchProject = async (domain: string, isSubdomain: boolean) => {
    'use server'
    const params = {
        populate: ['default_page', 'page_layouts'],
        fields: ['name', 'subdomain', 'domain'],
        filters: {
            is_deleted: {
                $ne: true,
            },
            ...(isSubdomain ? {
                subdomain: {
                    $eq: domain,
                },
            } : {
                domain: {
                    $eq: domain,
                }
            })
        },
    }
    const res = await getProjects(params)

    // Khong tim thay project.
    if (_isEmpty(res.data)) return notFound()

    return _head(res.data) as Project
}

export default async function SubdomainHandler({ searchParams }: SubdomainHandlerProps) {
    const { path } = searchParams;

    const headersList = headers();
    const host = headersList.get('host') || '';
    const hostWithoutPort = host.split(':')[0].toLowerCase();

    const isDev = process.env.NODE_ENV === 'development';
    const mainDomain = isDev ? 'localhost' : 'uyu.vn';

    // Nếu host là domain chính, không xử lý ở đây
    if (hostWithoutPort === mainDomain) {
        notFound();
    }

    let displayName = '';
    let isSubdomain = true;

    if (isDev) {
        // Trường hợp 'demo.localhost'
        const parts = hostWithoutPort.split('.');
        if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
            displayName = parts.slice(0, -1).join('.');
            isSubdomain = true;
        } else {
            // Custom domain trong môi trường dev
            displayName = hostWithoutPort;
            isSubdomain = false;
        }
    } else {
        // Môi trường production
        const mainDomainParts = mainDomain.split('.');
        const hostParts = hostWithoutPort.split('.');
        if (
            hostParts.length > mainDomainParts.length &&
            hostParts.slice(-mainDomainParts.length).join('.') === mainDomain
        ) {
            // Subdomain của mainDomain
            displayName = hostParts.slice(0, -mainDomainParts.length).join('.');
            isSubdomain = true;
        } else {
            // Custom domain
            displayName = hostParts[0];
            isSubdomain = false;
        }
    }

    const { page_layouts, default_page } = await fetchProject(displayName, isSubdomain)

    const getPage = () => {
        if (path === '/') return default_page
        const pageByPath = page_layouts.find(p => p.path === _trimStart(path, '/'))
        if (_isEmpty(pageByPath)) return notFound()
        return pageByPath
    }
    const pageData = getPage()

    metadata.title = pageData.title;
    metadata.description = pageData.description

    // return (
    //     <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
    //         <h1>
    //             Chào mừng đến với {displayName}
    //         </h1>
    //         <p>Đây là trang {path || 'home'} của {displayName}.</p>
    //     </div>
    // );

    return <LayoutPreview components={pageData.data} pageData={pageData} />
}
