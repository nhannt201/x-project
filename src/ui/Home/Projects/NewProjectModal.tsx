'use client';

import { useState } from 'react';

interface NewProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (name: string, slug: string) => void;
}

export default function NewProjectModal({
    isOpen,
    onClose,
    onCreate,
}: NewProjectModalProps) {
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');

    const handleCreate = () => {
        onCreate(name, slug);
        setName('');
        setSlug('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="bg-white rounded-md p-6 w-96">
                <h2 className="text-xl font-bold mb-4">Tạo Project Mới</h2>
                <div className="mb-4">
                    <label className="block text-gray-700">Tên Project</label>
                    <input
                        type="text"
                        className="w-full mt-1 p-2 border rounded-md"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nhập tên project"
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700">Subdomain</label>
                    <input
                        type="text"
                        className="w-full mt-1 p-2 border rounded-md"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="Nhập subdomain"
                    />
                </div>
                <div className="flex justify-end space-x-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-300 rounded-md"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleCreate}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md"
                    >
                        Tạo
                    </button>
                </div>
            </div>
        </div>
    );
}
