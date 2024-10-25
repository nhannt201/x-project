// src/app/subdomain-handler/page.tsx

import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getProjects } from '@/services/projectService';

import _head from 'lodash/head';
import _trimStart from 'lodash/trimStart';
import _isEmpty from 'lodash/isEmpty';

import LayoutPreview from '../../ui/Editor/Layout/LayoutPreview';
import { Project } from "@/types/project";

interface SubdomainHandlerProps {
    searchParams: { path?: string };
}

// Hàm chia sẻ để lấy project
const fetchProject = async (domain: string, isSubdomain: boolean): Promise<Project> => {
    const params = {
        populate: ['default_page', 'page_layouts'],
        fields: ['name', 'subdomain', 'domain'],
        filters: {
            is_deleted: {
                $ne: true,
            },
            ...(isSubdomain
                ? { subdomain: { $eq: domain } }
                : { domain: { $eq: domain } }),
        },
    };
    const res = await getProjects(params);

    // Không tìm thấy project.
    if (_isEmpty(res.data)) {
        notFound();
    }

    return _head(res.data) as Project;
};

// Hàm để xác định displayName và isSubdomain
const determineDomainInfo = (hostWithoutPort: string, isDev: boolean, mainDomain: string): { displayName: string; isSubdomain: boolean } => {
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

    return { displayName, isSubdomain };
};

// Hàm generateMetadata
export async function generateMetadata({ searchParams }: SubdomainHandlerProps): Promise<Metadata> {
    const { path } = await searchParams;

    const headersList = await headers();
    const host = headersList.get('host') || '';
    const hostWithoutPort = host.split(':')[0].toLowerCase();

    const isDev = process.env.NODE_ENV === 'development';
    const mainDomain = isDev ? 'localhost' : 'uyu.vn';

    // Nếu host là domain chính, không xử lý ở đây
    if (hostWithoutPort === mainDomain) {
        return {};
    }

    const { displayName, isSubdomain } = determineDomainInfo(hostWithoutPort, isDev, mainDomain);

    const project = await fetchProject(displayName, isSubdomain);
    const { page_layouts, default_page } = project;

    const getPage = () => {
        if (path === '/') return default_page;
        const pageByPath = page_layouts.find(p => p.path === _trimStart(path, '/'));
        if (_isEmpty(pageByPath)) return notFound();
        return pageByPath;
    };
    const pageData = getPage();

    return {
        title: pageData.title,
        description: pageData.description,
        openGraph: {
            title: pageData.title,
            description: pageData.description,
            url: `https://${hostWithoutPort}/${path || ''}`,
            // siteName: 'Tên Trang Web Của Bạn',
            // images: [
            //     {
            //         url: 'https://example.com/image.jpg',
            //         width: 800,
            //         height: 600,
            //         alt: 'Mô tả hình ảnh',
            //     },
            // ],
            // Thêm các thuộc tính Open Graph khác nếu cần
        },
        // Thêm các trường metadata khác tại đây nếu cần
    };
}

const SubdomainHandler = async ({ searchParams }: SubdomainHandlerProps) => {
    const { path } = await searchParams;

    const headersList = await headers();
    const host = headersList.get('host') || '';
    const hostWithoutPort = host.split(':')[0].toLowerCase();

    const isDev = process.env.NODE_ENV === 'development';
    const mainDomain = isDev ? 'localhost' : 'uyu.vn';

    // Nếu host là domain chính, không xử lý ở đây
    if (hostWithoutPort === mainDomain) {
        notFound();
    }

    const { displayName, isSubdomain } = determineDomainInfo(hostWithoutPort, isDev, mainDomain);

    const { page_layouts, default_page } = await fetchProject(displayName, isSubdomain);

    const getPage = () => {
        if (path === '/') return default_page;
        const pageByPath = page_layouts.find(p => p.path === _trimStart(path, '/'));
        if (_isEmpty(pageByPath)) return notFound();
        return pageByPath;
    };
    const pageData = getPage();

    return <LayoutPreview components={pageData.data} pageData={pageData} />;
};

export default SubdomainHandler;
