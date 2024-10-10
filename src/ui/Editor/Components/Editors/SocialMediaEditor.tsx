// src/components/editors/SocialMediaEditor.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type SocialMediaEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const SocialMediaEditor: React.FC<SocialMediaEditorProps> = ({ component, editComponent }) => {
    const { socialLinks = [] } = component;

    const handleLinkChange = (index: number, field: Partial<{ platform: string; url: string; icon: string }>) => {
        const newLinks = [...socialLinks];
        newLinks[index] = { ...newLinks[index], ...field };
        editComponent({ socialLinks: newLinks });
    };

    const addSocialLink = () => {
        editComponent({
            socialLinks: [...socialLinks, { platform: '', url: '', icon: '' }],
        });
    };

    const removeSocialLink = (index: number) => {
        const newLinks = socialLinks.filter((_, i) => i !== index);
        editComponent({ socialLinks: newLinks });
    };

    return (
        <div>
            <div className="mb-2">
                <label className="block text-sm">Social Media Links:</label>
                {socialLinks.map((link, index) => (
                    <div key={index} className="mb-2 border p-2 rounded">
                        <div className="mb-1">
                            <label className="text-sm">Platform:</label>
                            <input
                                type="text"
                                value={link.platform}
                                onChange={(e) => handleLinkChange(index, { platform: e.target.value })}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-1">
                            <label className="text-sm">URL:</label>
                            <input
                                type="text"
                                value={link.url}
                                onChange={(e) => handleLinkChange(index, { url: e.target.value })}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-1">
                            <label className="text-sm">Icon (optional):</label>
                            <input
                                type="text"
                                value={link.icon}
                                onChange={(e) => handleLinkChange(index, { icon: e.target.value })}
                                className="border p-1 w-full"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => removeSocialLink(index)}
                            className="mt-1 text-red-500"
                        >
                            Remove Link
                        </button>
                    </div>
                ))}
                <button type="button" onClick={addSocialLink} className="mt-2 p-1 bg-blue-500 text-white rounded">
                    Add Social Link
                </button>
            </div>
        </div>
    );
};

export default SocialMediaEditor;
