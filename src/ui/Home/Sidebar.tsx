'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaProjectDiagram, FaCog, FaFlask } from 'react-icons/fa';

export default function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: 'Projects', icon: <FaProjectDiagram />, href: '/projects' },
        { name: 'Studio', icon: <FaFlask />, href: '/studio' },
        { name: 'Settings', icon: <FaCog />, href: '/settings' },
    ];

    return (
        <aside className="w-64 bg-gray-800 text-white">
            <div className="p-4">
                <h2 className="text-2xl font-bold">Menu</h2>
            </div>
            <nav className="mt-8">
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={`flex items-center px-4 py-2 hover:bg-gray-700 ${pathname === item.href ? 'bg-gray-700' : ''
                            }`}
                    >
                        <span className="mr-3">{item.icon}</span>
                        {item.name}
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
