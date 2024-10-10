// src/components/renderers/SocialMediaRenderer.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiGithub, FiShare2 } from 'react-icons/fi';

const iconMap: { [key: string]: JSX.Element } = {
    facebook: <FiFacebook />,
    twitter: <FiTwitter />,
    instagram: <FiInstagram />,
    linkedin: <FiLinkedin />,
    github: <FiGithub />,
    // Thêm các mapping khác nếu cần
};

type SocialMediaRendererProps = {
    component: ComponentType;
};

const SocialMediaRenderer: React.FC<SocialMediaRendererProps> = ({ component }) => {
    const { socialLinks = [] } = component;

    return (
        <div className="flex space-x-4">
            {socialLinks.map((link, index) => {
                const icon = link.icon ? (
                    <img src={link.icon} alt={link.platform} className="w-6 h-6" />
                ) : (
                    iconMap[link.platform.toLowerCase()] || <FiShare2 />
                );

                return (
                    <a key={index} href={link.url} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                        {icon}
                    </a>
                );
            })}
        </div>
    );
};

export default SocialMediaRenderer;
